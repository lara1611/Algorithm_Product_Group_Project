from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_health_check() -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_route_requires_start_and_end() -> None:
    response = client.post("/api/route")

    assert response.status_code == 422


def test_compare_NOT_IMPLEMENTED() -> None:
    response = client.post("/api/compare")

    assert response.status_code == 501
