"""Suite pytest untuk memverifikasi FastAPI Backend (health, kernel, SQL, dataset, AI search, progress)."""
from __future__ import annotations

import os

os.environ["PREWARM_KERNEL"] = "false"

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_and_diagnostics() -> None:
    with TestClient(app) as tc:
        r = tc.get("/api/health")
        assert r.status_code == 200
        body = r.json()
        assert body["ok"] is True
        assert body["knowledge_chunks"] > 50

        d = tc.get("/api/system/diagnostics")
        assert d.status_code == 200
        assert d.json()["libraries"]["pandas"] is not None


def test_sql_schema_execute_and_grade() -> None:
    s = client.get("/api/sql/schema?engine=sqlite&database=belajar.db")
    assert s.status_code == 200
    table_names = [t["name"] for t in s.json()["tables"]]
    assert "titanic" in table_names and "orders" in table_names

    # Blokir query destruktif
    bad = client.post("/api/sql/execute", json={"sql": "DROP TABLE titanic;", "engine": "sqlite"})
    assert bad.status_code == 200
    assert bad.json()["ok"] is False

    # Uji Auto Grader SQL lulus
    g = client.post(
        "/api/sql/grade",
        json={
            "challenge_id": "sql-03",
            "sql": "SELECT DISTINCT category FROM products ORDER BY category ASC;",
        },
    )
    assert g.status_code == 200
    assert g.json()["passed"] is True


def test_datasets_list_and_profile() -> None:
    r = client.get("/api/datasets")
    assert r.status_code == 200
    assert r.json()["total"] >= 21

    p = client.get("/api/datasets/titanic/profile")
    assert p.status_code == 200
    assert p.json()["total_rows"] == 891
    assert "Survived" in p.json()["columns"]


def test_kernel_execute_and_variables() -> None:
    res = client.post(
        "/api/kernel/execute",
        json={
            "session_id": "pytest-session",
            "code": "import pandas as pd\nx_test_val = 42\nprint('hasil:', x_test_val * 2)",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert any("hasil: 84" in o.get("text", "") for o in data["outputs"])

    v = client.get("/api/kernel/variables/pytest-session")
    assert v.status_code == 200
    names = [item["name"] for item in v.json()["variables"]]
    assert "x_test_val" in names


def test_ai_knowledge_search_and_progress() -> None:
    s = client.get("/api/ai/search?q=data%20leakage%20cancellation_reason")
    assert s.status_code == 200
    assert len(s.json()["results"]) >= 1

    up = client.post("/api/progress", json={"namespace": "quiz", "item_key": "pytest-k1", "data": {"score": 5}})
    assert up.status_code == 200
    rd = client.get("/api/progress")
    assert rd.status_code == 200
    assert rd.json()["progress"]["quiz"]["pytest-k1"]["data"]["score"] == 5
