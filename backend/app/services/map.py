# Routing map loading and nearest-node lookup, incline graphs, and avoided areas.
#
# The graph itself lives in app/algorithms/graph.py. This service owns the map
# file and the index used to snap clicked coordinates onto the road network, and
# builds the graph each route request should search (incline + avoided areas).

import logging
import math
import os
from collections.abc import AsyncGenerator, Sequence
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

import numpy as np
import shapely
from fastapi import FastAPI

from app.algorithms.graph import Edge, Graph, Node, haversine
from app.algorithms.incline import Incline, apply_incline

logger = logging.getLogger(__name__)

# Where the map is saved - downloaded from OpenStreetMap the first time if missing
GRAPH_FILE = Path(os.environ.get("GRAPH_FILE", "exeter_walk.graphml"))
EXETER_PLACE = "Exeter, Devon, England"

# A click further than this from any path is treated as outside the map
MAX_SNAP_DISTANCE_M = 500.0

# Coordinates are [lat, lng], matching Leaflet on the frontend
type LatLng = tuple[float, float]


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

        # One graph per incline level, built the first time each is asked for
        self._incline_graphs: dict[Incline, Graph] = {Incline.NONE: graph}

        # Every edge once (u, v with u listed first), drawn as a straight line
        # between its two nodes - the same line the frontend draws for the route
        self._edges: list[Edge] = []
        seen: set[frozenset[Node]] = set()
        for u, neighbours in graph.graph.items():
            for v in neighbours:
                pair = frozenset((u, v))
                if (
                    pair in seen
                    or u not in graph.coords
                    or v not in graph.coords
                ):
                    continue
                seen.add(pair)
                self._edges.append((u, v))
        # shapely uses (x, y) = (lng, lat)
        lines = (
            shapely.linestrings(
                [
                    [graph.coords[u][::-1], graph.coords[v][::-1]]
                    for u, v in self._edges
                ]
            )
            if self._edges
            else []
        )
        self._edge_tree = shapely.STRtree(lines)

    @property
    def has_elevation(self) -> bool:
        return bool(self.graph.elevations)

    # Nearest node to a point, and how far away it is in metres.
    # Uses a flat-earth approximation to find the closest node (accurate at city
    # scale), then the exact distance to report it.
    def nearest(self, point: tuple[float, float]) -> tuple[Node, float]:
        lat, lng = math.radians(point[0]), math.radians(point[1])
        dx = (self.lngs - lng) * math.cos(lat)
        dy = self.lats - lat
        node = self.node_ids[int(np.argmin(dx * dx + dy * dy))]
        return node, haversine(point, self.graph.coords[node])

    # The graph weighted for the chosen incline level (cached, as it covers the whole map)
    def graph_for(self, incline: Incline) -> Graph:
        if incline not in self._incline_graphs:
            self._incline_graphs[incline] = apply_incline(self.graph, incline)
        return self._incline_graphs[incline]

    # Every directed edge (both directions) that crosses or lies inside any of the areas
    def blocked_edges(self, areas: Sequence[Any]) -> set[Edge]:
        blocked: set[Edge] = set()
        for area in areas:
            for i in self._edge_tree.query(area, predicate="intersects"):
                u, v = self._edges[int(i)]
                blocked.add((u, v))
                blocked.add((v, u))
        return blocked

    # Is this node inside (or on the edge of) any of the areas?
    def in_areas(self, node: Node, areas: Sequence[Any]) -> bool:
        lat, lng = self.graph.coords[node]
        point = shapely.Point(lng, lat)
        return any(area.intersects(point) for area in areas)

    # The graph a route request should search: incline weights, minus avoided areas
    def routing_graph(
        self, incline: Incline, areas: Sequence[Any] = ()
    ) -> tuple[Graph, int]:
        graph = self.graph_for(incline)
        if not areas:
            return graph, 0
        blocked = self.blocked_edges(areas)
        return graph.without_edges(blocked), len(blocked) // 2


# Turn the polygons drawn on the frontend ([lat, lng] points) into shapely shapes.
# A self-crossing polygon (e.g. a "bow tie" drawn by mistake) is repaired rather than rejected.
def make_areas(polygons: Sequence[Sequence[LatLng]]) -> list[Any]:
    areas = []
    for points in polygons:
        area = shapely.Polygon([(lng, lat) for lat, lng in points])
        if not area.is_valid:
            area = shapely.make_valid(area)
        if not area.is_empty:
            areas.append(area)
    return areas


def load_osmnx_graph(path: Path) -> Any:
    # Imported here so the rest of the app (and its tests) don't need osmnx loaded
    import osmnx as ox

    if path.exists():
        return ox.load_graphml(path)
    G = ox.graph_from_place(EXETER_PLACE, network_type="walk")
    ox.save_graphml(G, path)
    return G


def load_graph(path: Path) -> Graph:
    graph = Graph.from_osmnx(load_osmnx_graph(path))
    if not graph.elevations:
        logger.warning(
            "Map %s has no elevation data, so incline settings will have no "
            "effect. Run `python -m app.services.elevation` once to add it.",
            path,
        )
    return graph


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    # Load the map once when the server starts (tests can set their own map first)
    if not hasattr(app.state, "map_index"):
        app.state.map_index = MapIndex(load_graph(GRAPH_FILE))
    yield
