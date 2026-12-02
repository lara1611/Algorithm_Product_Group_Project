from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import JSONResponse

from app.services.osm import EXETER_PLACE, get_geojson

router = APIRouter()


@router.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "message": "A* Visualiser API is running!"}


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
async def calculate_route() -> None:
    raise HTTPException(
        status_code=501,
        detail="Route calculation has not been implemented yet.",
    )


@router.post("/compare")
async def compare_algorithm() -> None:
    raise HTTPException(
        status_code=501,
        detail="Algorithm comparison has not been implemented yet.",
    )
