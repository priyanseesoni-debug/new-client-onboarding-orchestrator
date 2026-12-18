from typing import Protocol, Literal
from pydantic import BaseModel, HttpUrl, Field, field_validator

class Intake(BaseModel):
    client_id: str = Field(min_length=1)
    website: HttpUrl
    objective: str = Field(min_length=1, pattern=r"\S")

    @field_validator("website")
    @classmethod
    def public_url(cls, url):
        if url.username or url.password:
            raise ValueError("Remove credentials")
        return url

class Receipt(BaseModel):
    client_id: str
    status: Literal["validated"]

class Assignment(BaseModel):
    audit_id: str
    version: int = Field(gt=0)
    specialist: str
    instructions: str

class Observation(BaseModel):
    issue_code: str
    asset: str
    evidence_ids: list[str] = Field(min_length=1)

class Orchestrator(Protocol):
    async def plan(self, intake: Intake) -> list[Assignment]: ...

class Specialist(Protocol):
    async def inspect(self, task: Assignment) -> list[Observation]: ...
