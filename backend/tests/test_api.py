from fastapi.testclient import TestClient
from app.main import app
from app.services.contracts import Observation
from pydantic import ValidationError
import pytest

client = TestClient(app)

def test_health():
    assert client.get("/health").json() == {"status":"ok"}

def test_contract():
    body = dict(client_id="1", website="https://test.example", objective="Sales")
    path = "/v1/intakes/validate"
    assert client.post(path,json=body).json()["status"] == "validated"
    for bad in [dict(website="ftp://example.org"),dict(objective=" "),dict(website="https://secret@example.org")]:
        assert client.post(path,json=body|bad).status_code == 422

def test_evidence_required():
    with pytest.raises(ValidationError):
        Observation(issue_code="TEST", asset="home", evidence_ids=[])
