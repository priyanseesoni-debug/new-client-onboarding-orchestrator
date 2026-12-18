import os
from alembic import context
from sqlalchemy import create_engine
from app.models import Base

engine = create_engine(os.getenv("DATABASE_URL") or context.config.get_main_option("sqlalchemy.url"))
with engine.connect() as conn:
    context.configure(connection=conn, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
