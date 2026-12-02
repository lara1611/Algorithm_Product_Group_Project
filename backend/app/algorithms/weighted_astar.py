from .astar import a_star_search
from .graph import Graph, Node, VisitCallback


def weighted_a_star_srch(
    graph: Graph,
    source: Node,
    goal: Node,
    on_visit: VisitCallback | None = None,
    weight: float = 1.5,
) -> tuple[float, list[Node]]:
    return a_star_search(graph, source, goal, on_visit=on_visit, weight=weight)
