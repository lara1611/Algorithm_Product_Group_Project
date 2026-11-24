import networkx as nx
import osmnx
from osmnx._errors import InsufficientResponseError

from app.schemas.node import BoundingBox, NetworkType, Node


def get_nodes_in_bbox(
    bbox: BoundingBox,
    *,
    network_type: NetworkType = "drive",
    simplify: bool = False,
) -> list[Node]:
    """
    Retrieve every OSM graph node within the given bounding box.

    OSMnx is a wrapper for the Overpass API.
    """
    try:
        graph: nx.MultiDiGraph = osmnx.graph_from_bbox(
            (bbox.west, bbox.south, bbox.east, bbox.north),
            network_type=network_type,
            simplify=simplify,
            retain_all=True,
        )
    except InsufficientResponseError:
        # Raised when there is no data for the area
        return []

    # Make a list of the returned nodes
    nodes = [
        Node(
            id=int(node_id),
            lat=float(data["y"]),
            lon=float(data["x"]),
        )
        for node_id, data in graph.nodes(data=True)
        # Check if the node is valid
        if "x" in data
        and "y" in data
        and bbox.west <= data["x"] <= bbox.east
        and bbox.south <= data["y"] <= bbox.north
    ]

    # Return a sorted list of nodes, by id
    return sorted(nodes, key=lambda node: node.id)
