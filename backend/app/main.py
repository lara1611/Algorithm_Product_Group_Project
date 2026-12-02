# FastAPI backend - serves walking routes on the Exeter map to the frontend
# by Alfred Morland
#
# Run from the backend folder with:
#   uv run uvicorn app.main:app --reload
#
# Coordinates are [lat, lng] everywhere, matching Leaflet on the frontend.
# Node IDs are sent as strings in both "nodes" and "events", so they always match.

import math
import os
import time
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from pathlib import Path

import numpy as np
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel

from app.algorithms.registry import ALGORITHMS
from app.algorithms.graph import Graph, Node, haversine

# Where the map is saved - downloaded from OpenStreetMap the first time if missing
GRAPH_FILE = Path(os.environ.get("GRAPH_FILE", "exeter_walk.graphml"))

# A click further than this from any path is treated as outside the map
MAX_SNAP_DISTANCE_M = 500.0

type LatLng = tuple[float, float]


# ---------- Request / response formats ----------


class RouteRequest(BaseModel):
    start: LatLng
    end: LatLng
    algorithm: str = "bidirectional_astar"


class RouteStats(BaseModel):
    visited: int
    runtime_ms: float


class RouteResponse(BaseModel):
    algorithm: str
    found: bool
    # None when no route exists (JSON has no infinity)
    distance_m: float | None
    # The route as [lat, lng] points, start to end
    route: list[LatLng]
    stats: RouteStats
    # Coordinates of every node that appears in events, keyed by node ID
    nodes: dict[str, LatLng]
    # [node, parent, direction] in the order nodes were visited
    events: list[tuple[str, str | None, int]]


# ---------- Map ----------


class MapIndex:
    # The routing graph, plus a fast lookup for the nearest node to a clicked point
    def __init__(self, graph: Graph) -> None:
        if not graph.coords:
            raise ValueError("Graph has no node coordinates")
        self.graph = graph
        self.node_ids: list[Node] = list(graph.coords)
        coords = np.radians(
            np.array([graph.coords[n] for n in self.node_ids], dtype=float)
        )
        self.lats = coords[:, 0]
        self.lngs = coords[:, 1]

    # Nearest node to a point, and how far away it is in metres.
    # Uses a flat-earth approximation to find the closest node (accurate at city scale),
    # then the exact distance to report it
    def nearest(self, point: LatLng) -> tuple[Node, float]:
        lat, lng = math.radians(point[0]), math.radians(point[1])
        dx = (self.lngs - lng) * math.cos(lat)
        dy = self.lats - lat
        node = self.node_ids[int(np.argmin(dx * dx + dy * dy))]
        return node, haversine(point, self.graph.coords[node])


def load_graph(path: Path) -> Graph:
    # Imported here so the rest of the app (and its tests) don't need osmnx loaded
    import osmnx as ox

    if path.exists():
        G = ox.load_graphml(path)
    else:
        G = ox.graph_from_place("Exeter, Devon, England", network_type="walk")
        ox.save_graphml(G, path)
    return Graph.from_osmnx(G)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # Load the map once when the server starts (tests can set their own map first)
    if not hasattr(app.state, "map_index"):
        app.state.map_index = MapIndex(load_graph(GRAPH_FILE))
    yield


app = FastAPI(title="Smart Route Planner", lifespan=lifespan)


# ---------- Endpoints ----------


@app.get("/api/algorithms")
def list_algorithms() -> list[str]:
    # Names the frontend can send as "algorithm"
    return list(ALGORITHMS)


@app.post("/api/route")
def find_route(body: RouteRequest, request: Request) -> RouteResponse:
    if body.algorithm not in ALGORITHMS:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown algorithm '{body.algorithm}'. Choose from: {', '.join(ALGORITHMS)}",
        )

    map_index: MapIndex = request.app.state.map_index
    coords = map_index.graph.coords

    # Snap the clicked points to the nearest nodes on the map
    start, start_gap = map_index.nearest(body.start)
    end, end_gap = map_index.nearest(body.end)
    if start_gap > MAX_SNAP_DISTANCE_M or end_gap > MAX_SNAP_DISTANCE_M:
        raise HTTPException(
            status_code=422,
            detail="Start or end point is too far from any path on the map",
        )

    # Record every visit for the animation
    events: list[tuple[str, str | None, int]] = []
    visited_nodes: set[Node] = set()

    def record(node: Node, parent: Node | None, direction: int) -> None:
        events.append(
            (str(node), None if parent is None else str(parent), direction)
        )
        visited_nodes.add(node)

    started = time.perf_counter()
    distance, route = ALGORITHMS[body.algorithm](
        map_index.graph, start, end, record
    )
    runtime_ms = (time.perf_counter() - started) * 1000

    found = distance != float("inf")
    return RouteResponse(
        algorithm=body.algorithm,
        found=found,
        distance_m=distance if found else None,
        route=[coords[n] for n in route],
        stats=RouteStats(visited=len(events), runtime_ms=runtime_ms),
        nodes={str(n): coords[n] for n in visited_nodes},
        events=events,
    )


def main() -> None:
    import uvicorn

    uvicorn.run("app.main:app", reload=True)

from app.api.routes import router

if __name__ == "__main__":
    main()
