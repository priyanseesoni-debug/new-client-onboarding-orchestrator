from fastapi import FastAPI
from app.api.routes import router

app = FastAPI(title="OnboardAI contract preview")
app.include_router(router)
