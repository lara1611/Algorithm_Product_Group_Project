
from .graph import Graph, Node, VisitCallback

from .astar import a_star_search

def weighted_a_star_srch( graph: Graph, 
    source: Node, 
    goal: Node,
    weight: float = 1.5,
    on_visit: VisitCallback | None = None,
) -> tuple[float, list[Node]]:
    return a_star_search(graph, source, goal, on_visit=on_visit, weight=weight)

