import time
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.responses import JSONResponse

from app.algorithms.graph import Node
from app.algorithms.registry import ALGORITHMS
from app.schemas.route import RouteRequest, RouteResponse, RouteStats
from app.services.map import MAX_SNAP_DISTANCE_M, MapIndex
from app.services.osm import EXETER_PLACE, get_geojson

router = APIRouter()


@router.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "message": "A* Visualiser API is running!"}


@router.get("/algorithms")
def list_algorithms() -> list[str]:
    # Names the frontend can send as "algorithm"
    return list(ALGORITHMS)


@router.get("/geojson")
def get_geojson_route(
    place: Annotated[
        str,
        Query(description="Place name to fetch GeoJSON for."),
    ] = EXETER_PLACE,
) -> JSONResponse:
    """
    Retrieve the OSM road network as a GeoJSON FeatureCollection.

    Defaults to Exeter. The result is directly consumable by Leaflet's
    ``L.geoJSON`` helper on the frontend.
    """
    try:
        geojson = get_geojson(place=place)
    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail="Failed to retrieve GeoJSON data for the requested place.",
        ) from error

    return JSONResponse(content=geojson, media_type="application/geo+json")


@router.post("/route")
def find_route(body: RouteRequest, request: Request) -> RouteResponse:
    """
    Find the shortest route between two points using the chosen algorithm.

    Returns the route, its distance, search statistics, and every visited node
    so the frontend can animate the search.
    """
    if body.algorithm not in ALGORITHMS:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unknown algorithm '{body.algorithm}'. "
                f"Choose from: {', '.join(ALGORITHMS)}"
            ),
        )

    map_index: MapIndex = request.app.state.map_index
    coords = map_index.graph.coords

    # Snap the clicked points to the nearest nodes on the map
    start, start_gap = map_index.nearest(body.start)
    end, end_gap = map_index.nearest(body.end)
    if start_gap > MAX_SNAP_DISTANCE_M or end_gap > MAX_SNAP_DISTANCE_M:
        raise HTTPException(
            status_code=422,
            detail="Start or end point is too far from any path on the map",
        )

    # Record every visit for the animation
    events: list[tuple[str, str | None, int]] = []
    visited_nodes: set[Node] = set()

    def record(node: Node, parent: Node | None, direction: int) -> None:
        events.append(
            (str(node), None if parent is None else str(parent), direction)
        )
        visited_nodes.add(node)

    started = time.perf_counter()
    distance, route = ALGORITHMS[body.algorithm](
        map_index.graph, start, end, record
    )
    runtime_ms = (time.perf_counter() - started) * 1000

    found = distance != float("inf")
    return RouteResponse(
        algorithm=body.algorithm,
        found=found,
        distance_m=distance if found else None,
        route=[coords[n] for n in route],
        stats=RouteStats(visited=len(events), runtime_ms=runtime_ms),
        nodes={str(n): coords[n] for n in visited_nodes},
        events=events,
    )


@router.post("/compare")
async def compare_algorithm() -> None:
    raise HTTPException(
        status_code=501,
        detail="Algorithm comparison has not been implemented yet.",
    )
