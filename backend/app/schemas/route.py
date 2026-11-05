from typing import Literal

from pydantic import BaseModel

Algorithm = Literal["astar", "weighted_astar"]

Objective = Literal[
    "distance",
    "time",
    "fuel",
]


class RouteRequest(BaseModel):
    map_id: str
    start: str
    destination: str

    algorithm: Algorithm = "astar"
    objective: Objective = "distance"


class RouteResponse(BaseModel):
    path: list[str]
    total_cost: float

    expanded_nodes: int
    generated_nodes: int

    runtime_ms: int


class CompareRequest(BaseModel):
    map_id: str
    start: str
    destination: str

    objective: Objective = "distance"
    algorithms: list[Algorithm]


class CompareResponse(BaseModel):
    results: dict[str, RouteResponse]
