import networkx as nx
import osmnx
import pytest
from app.main import app
from fastapi.testclient import TestClient
from osmnx._errors import InsufficientResponseError

# Faked API for testing
client = TestClient(app)

BBOX_PARAMS = {
    "west": -3.55,
    "south": 50.70,
    "east": -3.50,
    "north": 50.75,
}


def _sample_graph() -> nx.MultiDiGraph:
    """
    Fake graph used for testing
    """

    graph = nx.MultiDiGraph()
    graph.add_node(2, x=-3.52, y=50.73)
    graph.add_node(1, x=-3.53, y=50.72)
    # Outside the requested bounding box, so must not be returned.
    graph.add_node(3, x=-3.49, y=50.72)
    return graph


def test_get_nodes_in_bbox(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    captured: dict[str, object] = {}

    # Fake function: overwrites call to get a real graph
    def fake_graph_from_bbox(
        bbox: tuple[float, float, float, float],
        **kwargs: object,
    ) -> nx.MultiDiGraph:
        captured["bbox"] = bbox
        captured["kwargs"] = kwargs
        return _sample_graph()

    # Replace the call to get the graph to the faked graph
    monkeypatch.setattr(osmnx, "graph_from_bbox", fake_graph_from_bbox)

    response = client.get(
        "/api/nodes",
        params={**BBOX_PARAMS, "network_type": "walk", "simplify": "true"},
    )

    assert response.status_code == 200

    body = response.json()
    assert body["count"] == 2
    assert body["nodes"] == [
        {"id": 1, "lat": 50.72, "lon": -3.53},
        {"id": 2, "lat": 50.73, "lon": -3.52},
    ]

    # OSMnx requires (west, south, east, north).
    assert captured["bbox"] == (-3.55, 50.70, -3.50, 50.75)
    assert captured["kwargs"] == {
        "network_type": "walk",
        "simplify": True,
        "retain_all": True,
    }


def test_get_nodes_in_bbox_no_data(
    monkeypatch: pytest.MonkeyPatch,
) -> None:

    # Faked response
    def fake_graph_from_bbox(
        bbox: tuple[float, float, float, float],
        **kwargs: object,
    ) -> nx.MultiDiGraph:
        raise InsufficientResponseError("No data elements in server response")

    monkeypatch.setattr(osmnx, "graph_from_bbox", fake_graph_from_bbox)

    response = client.get("/api/nodes", params=BBOX_PARAMS)

    assert response.status_code == 200
    assert response.json() == {"count": 0, "nodes": []}


def test_get_nodes_in_bbox_rejects_invalid_bounds() -> None:
    response = client.get(
        "/api/nodes",
        params={
            "west": 10.0,
            "south": 50.70,
            "east": -10.0,
            "north": 50.75,
        },
    )

    assert response.status_code == 422


def test_get_nodes_in_bbox_handles_osmnx_failure(
    monkeypatch: pytest.MonkeyPatch,
) -> None:

    # Simulate failing to access Overpass API (wrapped by OSMnx)
    def fake_graph_from_bbox(
        bbox: tuple[float, float, float, float],
        **kwargs: object,
    ) -> nx.MultiDiGraph:
        raise RuntimeError("Overpass is unavailable")

    monkeypatch.setattr(osmnx, "graph_from_bbox", fake_graph_from_bbox)

    response = client.get("/api/nodes", params=BBOX_PARAMS)

    assert response.status_code == 502
