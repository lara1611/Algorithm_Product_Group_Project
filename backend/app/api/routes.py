from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from app.schemas.node import BoundingBox, NetworkType, NodesResponse
from app.services.osm import get_nodes_in_bbox

router = APIRouter()


@router.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "message": "A* Visualiser API is running!"}


@router.get("/nodes")
def get_nodes(
    bbox: Annotated[
        BoundingBox,
        Query(description="Bounding box to query."),
    ],
    network_type: Annotated[
        NetworkType,
        Query(description="OSM network type to retrieve."),
    ] = "drive",
    simplify: Annotated[
        bool,
        Query(
            description="Simplify the graph to intersections only.",
        ),
    ] = False,
) -> NodesResponse:
    """
    Retrieve all OpenStreetMap nodes inside a bounding box.
    """
    try:
        # Get the nodes in the given bounding box
        nodes = get_nodes_in_bbox(
            bbox,
            network_type=network_type,
            simplify=simplify,
        )
    except Exception as error:
        # Generic failure
        raise HTTPException(
            status_code=502,
            detail="Failed to retrieve OSM data for the bounding box.",
        ) from error

    return NodesResponse(count=len(nodes), nodes=nodes)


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
