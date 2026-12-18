"""Run from backend with PYTHONPATH=. after alembic upgrade head."""
import json, os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from app.models import User, Client

with Session(create_engine(os.getenv("DATABASE_URL") or "sqlite:///local.db")) as db:
    db.merge(User(id="demo",name="Maya Patel",email="maya@example.invalid",role="manager"))
    db.flush()
    for i,(name,url,industry) in enumerate(json.loads(Path(__file__).with_name("clients.json").read_text()),1):
        db.merge(Client(id=str(i),company_name=name,website_url=url,industry=industry,business_model="D2C",account_manager_id="demo"))
    db.commit()
