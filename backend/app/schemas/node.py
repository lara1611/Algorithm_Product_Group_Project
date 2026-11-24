from typing import Literal, Self

from pydantic import BaseModel, Field, model_validator

# Types of OSM roads
NetworkType = Literal[
    "all",
    "all_public",
    "bike",
    "drive",
    "drive_service",
    "walk",
]


class BoundingBox(BaseModel):
    """
    A latitude/longitude bounding box in NE/SW coordinates.
    """

    north: float = Field(ge=-90.0, le=90.0)  # -90 <= N <= 90 (deg)
    east: float = Field(ge=-180.0, le=180.0)  # -180 <= E <= 180 (deg)
    south: float = Field(ge=-90.0, le=90.0)  # -90 <= S <= 90 (deg)
    west: float = Field(ge=-180.0, le=180.0)  # -180 <= W <= 180 (deg)

    @model_validator(mode="after")
    def _validate_ordering(self) -> Self:
        # Ensures that the coordinates are within valid bounds
        if self.west >= self.east:
            raise ValueError("west must be less than east")
        if self.south >= self.north:
            raise ValueError("south must be less than north")
        return self


class Node(BaseModel):
    """
    A single OpenStreetMap node.
    """

    id: int
    lat: float
    lon: float


class NodesResponse(BaseModel):
    """
    A list of OpenStreetMap nodes, as a response.
    """

    count: int
    nodes: list[Node]
