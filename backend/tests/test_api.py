from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

from app.main import app
from app.dependencies import get_current_admin

client = TestClient(app)

FAKE_ADMIN = {
    "id": "admin-123",
    "email": "admin@qwikqueue.test",
    "full_name": "Test Admin",
    "organization_name": "Test Clinic",
}


def test_health_check_and_docs():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    docs_res = client.get("/docs")
    assert docs_res.status_code == 200


def test_protected_endpoints_require_auth():
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/tokens/waiting").status_code == 401
    assert client.post("/api/tokens/next").status_code == 401
    assert client.get("/api/dashboard/stats").status_code == 401
    assert (
        client.post("/api/services", json={"name": "Billing", "prefix": "B"}).status_code
        == 401
    )


def test_admin_me_with_auth_override():
    app.dependency_overrides[get_current_admin] = lambda: FAKE_ADMIN
    try:
        res = client.get("/api/auth/me")
        assert res.status_code == 200
        assert res.json()["admin"]["email"] == "admin@qwikqueue.test"
    finally:
        app.dependency_overrides.clear()


def test_generate_token_public_and_queue_flow():
    mock_db = MagicMock()

    # Mock service lookup
    service_row = {
        "id": "svc-1",
        "name": "General Consultation",
        "prefix": "G",
        "organization_name": "Test Clinic",
        "is_active": True,
    }
    created_token = {
        "id": "tok-1",
        "customer_name": "Alice",
        "service_id": "svc-1",
        "service_name": "General Consultation",
        "organization_name": "Test Clinic",
        "token_number": "G-001",
        "token_date": "2026-11-25",
        "status": "waiting",
    }

    def table_side_effect(table_name: str):
        tbl = MagicMock()
        if table_name == "services":
            tbl.select.return_value.eq.return_value.eq.return_value.limit.return_value.execute.return_value = SimpleNamespace(
                data=[service_row]
            )
        elif table_name == "queue_tokens":
            tbl.select.return_value.eq.return_value.eq.return_value.execute.return_value = SimpleNamespace(
                data=[]
            )
            tbl.insert.return_value.execute.return_value = SimpleNamespace(
                data=[created_token]
            )
        return tbl

    mock_db.table.side_effect = table_side_effect

    with patch("app.routers.tokens.get_supabase_admin_client", return_value=mock_db):
        res = client.post(
            "/api/tokens",
            json={"customer_name": "Alice", "service_id": "svc-1"},
        )
        assert res.status_code == 201
        assert res.json()["token"]["token_number"] == "G-001"
        assert res.json()["token"]["status"] == "waiting"


def test_dashboard_stats_authenticated():
    app.dependency_overrides[get_current_admin] = lambda: FAKE_ADMIN
    mock_db = MagicMock()
    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = SimpleNamespace(
        data=[
            {"id": "1", "token_number": "G-001", "customer_name": "A", "service_name": "Gen", "status": "completed"},
            {"id": "2", "token_number": "G-002", "customer_name": "B", "service_name": "Gen", "status": "serving"},
            {"id": "3", "token_number": "G-003", "customer_name": "C", "service_name": "Gen", "status": "waiting"},
        ]
    )
    try:
        with patch("app.routers.dashboard.get_supabase_admin_client", return_value=mock_db):
            res = client.get("/api/dashboard/stats")
            assert res.status_code == 200
            data = res.json()
            assert data["total_tokens_today"] == 3
            assert data["waiting_tokens"] == 1
            assert data["completed_tokens"] == 1
            assert data["currently_serving"]["token_number"] == "G-002"
    finally:
        app.dependency_overrides.clear()
