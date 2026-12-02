# Incline weighting
# by Alfred Morland
#
# Turns the plain distance graph into one where climbing costs extra, so the
# algorithms prefer flatter routes. The user picks how much hills matter:
# none, low, medium or high impact.
#
# Model (based on Naismith's rule, with Langmuir's correction for steep descents):
#     uphill edge:          cost = length + k * metres climbed
#     steep downhill edge:  cost = length + (k / 3) * metres descended
#     anything else:        cost = length
#
# Naismith's rule says 1 m of climbing takes about as long as 8 m of flat walking,
# which is the "medium" setting. Langmuir adds time for descents steeper than
# about 12 degrees, at a third of the climbing rate.


import math
from collections.abc import Sequence
from enum import StrEnum
from itertools import pairwise

from .graph import Adjacency, Graph, Node


class Incline(StrEnum):
    NONE = "none"
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


# Extra cost (in metres of flat walking) for each metre climbed
CLIMB_PENALTY: dict[Incline, float] = {
    Incline.NONE: 0.0,
    Incline.LOW: 4.0,  # half of Naismith - hills matter a little
    Incline.MEDIUM: 8.0,  # Naismith's rule - roughly real walking time
    Incline.HIGH: 20.0,  # avoid hills strongly (e.g. pushing a buggy or wheelchair)
}

# Steep descents cost a third as much per metre as climbing (Langmuir)
DESCENT_PENALTY_RATIO = 1 / 3

# Descents steeper than this gradient (about 12 degrees) count as steep
STEEP_DESCENT_GRADE = math.tan(math.radians(12))


# Cost of walking one edge, given its length and how much it climbs (negative = downhill)
def edge_cost(length: float, rise: float, incline: Incline) -> float:
    penalty = CLIMB_PENALTY[incline]
    if penalty == 0 or length <= 0:
        return length
    if rise > 0:
        return length + penalty * rise
    if -rise > STEEP_DESCENT_GRADE * length:
        return length + penalty * DESCENT_PENALTY_RATIO * -rise
    return length


# Change in height (metres) going from a to b, or 0 if either has no elevation
def rise_between(graph: Graph, a: Node, b: Node) -> float:
    if a in graph.elevations and b in graph.elevations:
        return graph.elevations[b] - graph.elevations[a]
    return 0.0


# Build a graph whose edge weights include the incline penalty.
# Uphill and downhill now cost different amounts, so A -> B and B -> A get different weights.
# Returns the same graph unchanged if there is no penalty or no elevation data.
def apply_incline(graph: Graph, incline: Incline) -> Graph:
    if CLIMB_PENALTY[incline] == 0 or not graph.elevations:
        return graph

    adj: Adjacency = {}
    for u, neighbours in graph.graph.items():
        adj[u] = {
            v: edge_cost(length, rise_between(graph, u, v), incline)
            for v, length in neighbours.items()
        }
    return graph.with_adjacency(adj)


# Real walking distance of a route in metres, using the plain (no incline) graph
def route_length(graph: Graph, route: Sequence[Node]) -> float:
    return sum(graph.graph[a][b] for a, b in pairwise(route))


# Total metres climbed and descended along a route
def route_elevation_change(
    graph: Graph, route: Sequence[Node]
) -> tuple[float, float]:
    gain = loss = 0.0
    for a, b in pairwise(route):
        rise = rise_between(graph, a, b)
        if rise > 0:
            gain += rise
        else:
            loss -= rise
    return gain, loss
