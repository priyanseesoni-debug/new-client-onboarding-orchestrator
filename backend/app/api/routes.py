from fastapi import APIRouter
from app.services.contracts import Intake, Receipt

router = APIRouter()

@router.get("/health")
def health():
    return {"status": "ok"}

@router.post("/v1/intakes/validate")
def validate(payload: Intake) -> Receipt:
    return Receipt(client_id=payload.client_id, status="validated")
