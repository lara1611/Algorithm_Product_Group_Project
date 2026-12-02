from pydantic import BaseModel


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
