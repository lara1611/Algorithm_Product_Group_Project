# Every routing algorithm, by the name the API and benchmarks use to choose it.
# Each one is called as: algorithm(graph, source, goal, on_visit=None) -> (distance, route)
# To add an algorithm, import it here and add it to ALGORITHMS.

from collections.abc import Callable

from .bi_directional import bidirectional_astar
from .dijkstra import dijkstra
from .graph import Graph, Node, VisitCallback
from .weighted_astar import weighted_a_star_srch
from .astar import a_star_search

from backend.app.algorithms import astar, bi_directional

type Algorithm = Callable[
    [Graph, Node, Node, VisitCallback | None], tuple[float, list[Node]]
]

ALGORITHMS: dict[str, Algorithm] = {
    "dijkstra": dijkstra,
    "bidirectional_astar": bidirectional_astar,
    "astar": a_star_search,
    "weighted_astar": weighted_a_star_srch,
}