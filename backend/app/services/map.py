# Routing map loading and nearest-node lookup.
#
# The graph itself lives in app/algorithms/graph.py. This service owns the map
# file and the index used to snap clicked coordinates onto the road network.

import math
import os
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from pathlib import Path

import numpy as np
from fastapi import FastAPI

from app.algorithms.graph import Graph, Node, haversine

# Where the map is saved - downloaded from OpenStreetMap the first time if missing
GRAPH_FILE = Path(os.environ.get("GRAPH_FILE", "exeter_walk.graphml"))

# A click further than this from any path is treated as outside the map
MAX_SNAP_DISTANCE_M = 500.0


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
    # Uses a flat-earth approximation to find the closest node (accurate at city
    # scale), then the exact distance to report it.
    def nearest(self, point: tuple[float, float]) -> tuple[Node, float]:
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
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    # Load the map once when the server starts (tests can set their own map first)
    if not hasattr(app.state, "map_index"):
        app.state.map_index = MapIndex(load_graph(GRAPH_FILE))
    yield
