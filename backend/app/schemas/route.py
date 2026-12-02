from pydantic import BaseModel

# Coordinates are [lat, lng] everywhere, matching Leaflet on the frontend
type LatLng = tuple[float, float]


class RouteRequest(BaseModel):
    """
    A request to find a route between two clicked map positions.
    """

    start: LatLng
    end: LatLng
    algorithm: str = "bidirectional_astar"


class RouteStats(BaseModel):
    """
    Search statistics returned alongside a route.
    """

    visited: int
    runtime_ms: float


class RouteResponse(BaseModel):
    """
    A calculated route, with the data needed to animate the search.
    """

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


class CompareRequest(BaseModel):
    """
    A request to compare several algorithms over the same route.
    """

    start: LatLng
    end: LatLng
    algorithms: list[str]


class CompareResponse(BaseModel):
    """
    The result of each algorithm in a comparison.
    """

    results: dict[str, RouteResponse]
