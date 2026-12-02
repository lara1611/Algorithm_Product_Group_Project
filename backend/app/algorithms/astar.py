# https://www.geeksforgeeks.org/python/a-search-algorithm-in-python/

import heapq
import math
from itertools import count

from .graph import FORWARD, Graph, Node, VisitCallback, trace_route

"""
A* works so that: f(n) = g(n) + h(n)
g(n): Actual cost from start node to node n.
h(n): Estimated cost from the current node n / cell to the destination.
f(n): Total estimated cost, from start node to target node through node n.
"""


"""
WHen searching for cheapest route, it keeps priority queue of unexplored nodes with cheapest f first
+ also has closed list = already explored
checks cheapest node and then updates its neighbours into open list.
stops when next cheapest node = destination
route = rebuilt from parent links back to start

Need to stop when destination is popped from the queue to insure optimal route.
If we stop when destination is first seen ≠ optimal solution

Weights :
w=0: behaves like Dijsktra algo (explores most nodes but slower)
w= 1: standard A*: fewer cells but runs faster
w > 1: even faster but route can be up to w times longer than the shortest one

Edge Weights must be real road lengths in meters to support data from OSMnx (Open Street Map)

Future work:
-blocked areas as user prefers to avoid certain areas
-add more obstacles like mud (= slows down), hills etcc

"""


class Cell:
    """Stores the A* scores and parent node for a node."""

    def __init__(self) -> None:
        self.parent: Node | None = None
        self.f = float("inf")
        # f starts at infinity so a discovered route can improve it
        self.g = float("inf")
        # cost from the start
        self.h = 0.0


def is_valid(graph: Graph, node: Node) -> bool:
    return node in graph.graph


# is the node on the map


def is_destination(node: Node, destination: Node) -> bool:
    return node == destination


# is the current node the final destination


def calculate_h_value(graph: Graph, node: Node, destination: Node) -> float:
    # manhattan distance = simpler version than euclidian distance
    # return abs(row - destination[0]) + abs(col - destination[1])

    # haversine distance formula already implemented in graph.py = in heuistic
    return graph.heuristic(node, destination)
    # estimated distance to desitination


def a_star_search(
    graph: Graph,
    source: Node,
    goal: Node,
    on_visit: VisitCallback | None = None,
    weight: float = 1.0,
) -> tuple[float, list[Node]]:
    # = (meters distance, route) or (inf, []) if no route

    # if we are already at the destination
    # front-end needs this info to draw route
    if is_destination(source, goal):
        if on_visit is not None:
            on_visit(source, None, FORWARD)
        return 0.0, [source]

    # create the closed list = keeps track of visited NODES
    closed_list: set[Node] = set()

    # create the cell-details table = stores info about every node
    #!! only made when node is hit
    node_details: dict[Node, Cell] = {}

    node_details[source] = Cell()
    node_details[source].f = 0
    node_details[source].g = 0
    node_details[source].h = 0
    node_details[source].parent = None

    # create open list = priority queue
    open_list: list[tuple[float, int, Node]] = []
    tie_break = count()  # AVOIDS CRASHES WHEN 2 NODES HAVE SAME F VALUE !!
    heapq.heappush(open_list, (0.0, next(tie_break), source))
    # source node is added to the priority queue with an initial cost of 0

    # start the A* search
    while open_list:
        _, _, node = heapq.heappop(open_list)
        # pop node with lowest f value from priority queue

        if node in closed_list:
            continue
        closed_list.add(node)  # = VISITED!!

        # NEEDED!! lets search see each node being explored
        # = necessary for animation side
        if on_visit is not None:
            on_visit(node, node_details[node].parent, FORWARD)

        if is_destination(node, goal):
            # need to follow baclk from parent to parent back to the start
            previous = {
                n: details.parent for n, details in node_details.items()
            }
            return node_details[node].g, trace_route(previous, goal)

        for neighbour, step_cost in graph.graph[node].items():
            if neighbour in closed_list:
                continue  # SKIP VISITED NODE

            # calculate for next nodes/ neighbours
            g_new = node_details[node].g + step_cost
            h_new = calculate_h_value(graph, neighbour, goal)
            f_new = (
                g_new + weight * h_new
            )  # for normal a_star it changes nothing since weight = 1

            # if first time its reached : create entry in node details
            if neighbour not in node_details:
                node_details[neighbour] = Cell()

            # if the new route is better, update node
            if node_details[neighbour].f > f_new:
                node_details[neighbour].f = f_new
                node_details[neighbour].g = g_new
                node_details[neighbour].h = h_new

                node_details[neighbour].parent = node

                heapq.heappush(open_list, (f_new, next(tie_break), neighbour))

    return math.inf, []  # id destination not reached


a_star = a_star_search
