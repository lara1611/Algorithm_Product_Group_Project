from typing import Annotated

from pydantic import BaseModel, Field

from app.algorithms.incline import Incline

# Coordinates are [lat, lng] everywhere, matching Leaflet on the frontend
type LatLng = tuple[float, float]

# An area to avoid, as the [lat, lng] corners of a polygon drawn on the map.
# The first point doesn't need repeating at the end.
type AvoidArea = Annotated[list[LatLng], Field(min_length=3)]


class RouteOptions(BaseModel):
    """
    Settings that change which route counts as best.
    """

    # How much hills should be avoided
    incline: Incline = Incline.NONE
    # Polygons the route must not enter or cross
    avoid_areas: list[AvoidArea] = []


class RouteRequest(RouteOptions):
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
    blocked_edges: int = (
        0  # How many path segments were removed by the avoided areas
    )


class RouteResponse(BaseModel):
    """
    A calculated route, with the data needed to animate the search.
    """

    algorithm: str
    found: bool
    # Real walking distance in metres. None when no route exists (JSON has no infinity)
    distance_m: float | None
    # What the algorithm minimised: distance plus any incline penalty, in
    # "equivalent flat metres". Equal to distance_m when incline is "none"
    cost: float | None
    incline: Incline
    # False if an incline was asked for but the map has no elevation data
    incline_applied: bool
    # Metres climbed / descended along the route (None without elevation data)
    elevation_gain_m: float | None
    elevation_loss_m: float | None
    # The route as [lat, lng] points, start to end
    route: list[LatLng]
    stats: RouteStats
    # Coordinates of every node that appears in events, keyed by node ID
    nodes: dict[str, LatLng]
    # [node, parent, direction] in the order nodes were visited
    events: list[tuple[str, str | None, int]]


class InclineOptionsResponse(BaseModel):
    """
    The incline levels the frontend can offer, and whether they will do anything.
    """

    levels: list[Incline]
    elevation_available: bool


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
