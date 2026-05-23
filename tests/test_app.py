"""
GradeGuard — Test Suite
Run with: pytest tests/ -v
"""

import json
import pytest
import sys, os

# Make sure app is importable from repo root
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import app as flask_app


@pytest.fixture
def client():
    flask_app.config["TESTING"] = True
    with flask_app.test_client() as c:
        yield c


# ── Basic route tests ─────────────────────────────────────────────────────

def test_home_loads(client):
    res = client.get("/")
    assert res.status_code == 200
    assert b"GradeGuard" in res.data


def test_about_loads(client):
    res = client.get("/about")
    assert res.status_code == 200
    assert b"About" in res.data


def test_health_endpoint(client):
    res  = client.get("/health")
    data = json.loads(res.data)
    assert res.status_code == 200
    assert data["status"] == "ok"
    assert "model_accuracy" in data


# ── Prediction tests ──────────────────────────────────────────────────────

GOOD_PAYLOAD = {
    "study_hours_per_week":  6.0,
    "attendance_percentage": 80.0,
    "assignments_submitted": 1,
    "average_CA_score":      65.0,
    "avg_sleep_hours":       7.0,
}

def test_predict_pass_student(client):
    res  = client.post("/predict",
                       data=json.dumps(GOOD_PAYLOAD),
                       content_type="application/json")
    data = json.loads(res.data)
    assert res.status_code == 200
    assert data["success"] is True
    assert data["label"] in ("Pass", "At Risk")
    assert 0 <= data["confidence"] <= 100


def test_predict_at_risk_student(client):
    payload = {
        "study_hours_per_week":  1.0,
        "attendance_percentage": 30.0,
        "assignments_submitted": 0,
        "average_CA_score":      25.0,
        "avg_sleep_hours":       4.0,
    }
    res  = client.post("/predict",
                       data=json.dumps(payload),
                       content_type="application/json")
    data = json.loads(res.data)
    assert res.status_code == 200
    assert data["success"] is True
    assert data["label"] == "At Risk"


def test_predict_missing_field(client):
    bad = {k: v for k, v in GOOD_PAYLOAD.items() if k != "average_CA_score"}
    res  = client.post("/predict",
                       data=json.dumps(bad),
                       content_type="application/json")
    assert res.status_code == 400


def test_predict_out_of_range(client):
    bad = {**GOOD_PAYLOAD, "attendance_percentage": 150}
    res  = client.post("/predict",
                       data=json.dumps(bad),
                       content_type="application/json")
    assert res.status_code == 400
