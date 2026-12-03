# Shared graph used by every search algorithm
# by Alfred Morland
#
# The graph only stores the map. Each algorithm is a separate function that takes
# a Graph, so one graph loaded at start-up can be used by all of them.

import math
from collections.abc import Callable, Hashable, Iterable
from typing import Any

# Type aliases for clarity
type Node = Hashable
type Coord = tuple[float, float]  # (lat, lon)
type Edge = tuple[Node, Node]  # (from, to)
type Adjacency = dict[
    Node, dict[Node, float]
]  # {node: {neighbour: weight, ...}, ...}
type Previous = dict[
    Node, Node | None
]  # {node: previous_node, ...} - used to trace the route back from goal to source

# Search directions, passed to on_visit so the renderer can colour each search
FORWARD, BACKWARD = 0, 1

# on_visit(node, parent, direction) is called each time a node is visited (popped from the queue) - for animation / recording.
# Every algorithm uses this same signature; one-directional searches always pass FORWARD
type VisitCallback = Callable[[Node, Node | None, int], None]

# Earth radius in metres - same value OSMnx uses for edge lengths, used for calculating straight-line distances
EARTH_RADIUS_M = 6_371_009


# Straight-line (great-circle) distance in metres between two (lat, lon) points
# uses the haversine formula, which is accurate for small distances (like walking routes)
# The formula is taken from https://en.wikipedia.org/wiki/Haversine_formula
def haversine(a: Coord, b: Coord) -> float:
    lat1, lon1 = map(math.radians, a)
    lat2, lon2 = map(math.radians, b)
    h = (
        math.sin((lat2 - lat1) / 2) ** 2
        + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2
    )
    return 2 * EARTH_RADIUS_M * math.asin(min(1.0, math.sqrt(h)))


class Graph:
    # Graph format: {node: {neighbour: weight, ...}, ...}
    # coords format: {node: (lat, lon), ...} - optional, only needed for A* heuristics
    # elevations format: {node: metres above sea level, ...} - optional, only needed for incline weighting

    def __init__(
        self,
        graph: Adjacency | None = None,
        coords: dict[Node, Coord] | None = None,
        elevations: dict[Node, float] | None = None,
    ):
        self.graph: Adjacency = graph if graph is not None else {}
        self.coords: dict[Node, Coord] = coords if coords is not None else {}
        self.elevations: dict[Node, float] = (
            elevations if elevations is not None else {}
        )

        # Reverse graph for backward searches, built the first time it's needed.
        # Change the graph through add_edge so this is kept up to date
        self._reverse: Adjacency | None = None

    # Create a graph from an OSMnx graph, keeping each node's coordinates for the heuristic
    # and its elevation (if the map has had elevations added) for incline weighting
    @classmethod
    def from_osmnx(cls, G: Any, weight: str = "length") -> "Graph":
        adj: Adjacency = {node: {} for node in G.nodes}
        for u, v, data in G.edges(data=True):
            w = float(data[weight])
            # OSMnx graphs can have several parallel edges between two nodes, so keep only the shortest one
            if v not in adj[u] or w < adj[u][v]:
                adj[u][v] = w
        coords = {
            node: (float(data["y"]), float(data["x"]))
            for node, data in G.nodes(data=True)
        }

        elevations: dict[Node, float] = {}
        for node, data in G.nodes(data=True):
            elevation = data.get("elevation")
            # Missing or NaN elevations are skipped - those edges are treated as flat
            if elevation is not None and not math.isnan(float(elevation)):
                elevations[node] = float(elevation)
        return cls(adj, coords, elevations)

    # Add a two-way edge (as the map is walking paths, so all edges are two-way) to the graph, with a weight
    def add_edge(self, node1: Node, node2: Node, weight: float) -> None:
        if weight < 0:
            raise ValueError("Edge weights must be non-negative")

        # creates the node's neighbour dictionary only if it doesn't exist yet
        self.graph.setdefault(node1, {})[node2] = weight
        self.graph.setdefault(node2, {})[node1] = weight

        # The graph has changed, so the reverse graph is out of date
        self._reverse = None

    # Reverse graph for backward search (v -> u for every u -> v)
    # Walking edges start two-way, but incline weighting makes uphill and downhill
    # cost different amounts, so the reverse graph is no longer the same as the original
    def reverse_graph(self) -> Adjacency:
        if self._reverse is None:
            reverse: Adjacency = {node: {} for node in self.graph}
            for u, neighbours in self.graph.items():
                for v, weight in neighbours.items():
                    reverse.setdefault(v, {})[u] = weight
            self._reverse = reverse
        return self._reverse

    # Estimated distance in metres between two nodes (0 if either has no coordinates)
    def heuristic(self, a: Node, b: Node) -> float:
        if a in self.coords and b in self.coords:
            return haversine(self.coords[a], self.coords[b])
        return 0.0

    # A new graph with the same nodes, coordinates and elevations but different edge weights
    def with_adjacency(self, graph: Adjacency) -> "Graph":
        return Graph(graph, self.coords, self.elevations)

    # A copy of the graph with some directed edges removed (used for avoided areas).
    # Only the neighbour dictionaries that change are copied, the rest are shared with
    # this graph, so this is fast even on the full Exeter map.
    # The algorithms never change the graph, so sharing the dictionaries is safe.
    def without_edges(self, blocked: Iterable[Edge]) -> "Graph":
        blocked_from: dict[Node, set[Node]] = {}
        for u, v in blocked:
            blocked_from.setdefault(u, set()).add(v)
        if not blocked_from:
            return self

        adj: Adjacency = dict(self.graph)
        for u, removed in blocked_from.items():
            if u in adj:
                adj[u] = {v: w for v, w in adj[u].items() if v not in removed}
        return self.with_adjacency(adj)


# Follow previous links back from end to the start, and return the route start -> end
# Returns a list of nodes, or an empty list if the end node is not reachable from the start
def trace_route(previous: Previous, end: Node) -> list[Node]:
    route: list[Node] = []
    current_node: Node | None = end
    while current_node is not None:
        route.append(current_node)
        current_node = previous[current_node]
    route.reverse()
    return route
