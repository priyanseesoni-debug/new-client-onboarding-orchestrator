from sqlalchemy import Column, ForeignKey, String, Integer, JSON, DateTime, Boolean, Numeric, UniqueConstraint, func
from sqlalchemy.orm import DeclarativeBase, relationship
from uuid import uuid4

class Base(DeclarativeBase):
    pass

class Row(Base):
    __abstract__ = True
    id = Column(String, primary_key=True,default=lambda: str(uuid4()))
    created_at = Column(DateTime(timezone=True), server_default=func.now(),nullable=False)

class User(Row):
    __tablename__ = "users"
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    role = Column(String, nullable=False)

class Client(Row):
    __tablename__ = "clients"
    company_name = Column(String, nullable=False)
    website_url = Column(String, nullable=False)
    industry = Column(String, nullable=False)
    business_model = Column(String, nullable=False)
    account_manager_id = Column(String, ForeignKey("users.id"), nullable=False)
    account_manager_record = relationship("User")
    updated_at = Column(DateTime, nullable=False,server_default=func.now(), onupdate=func.now())

class IntakeSubmission(Row):
    __tablename__ = "intake_submissions"
    client_id = Column(String, ForeignKey("clients.id"), nullable=False)
    client_record = relationship("Client")
    business_information = Column(JSON, nullable=False)
    objectives = Column(JSON, nullable=False)
    digital_presence = Column(JSON, nullable=False)
    audit_preferences = Column(JSON, nullable=False)
    status = Column(String, nullable=False)

class Plan(Row):
    __tablename__ = "plans"
    client_id = Column(String, ForeignKey("clients.id"), nullable=False)
    client_record = relationship("Client")
    intake_id = Column(String, ForeignKey("intake_submissions.id"), nullable=False)
    intake_record = relationship("IntakeSubmission")
    version = Column(Integer, nullable=False)
    scope = Column(JSON, nullable=False)
    specialist_assignments = Column(JSON, nullable=False)
    status = Column(String, nullable=False)
    estimated_cost = Column(Numeric, nullable=False)
    __table_args__ = (UniqueConstraint("intake_id","version"),)

class Audit(Row):
    __tablename__ = "audits"
    client_id = Column(String, ForeignKey("clients.id"), nullable=False)
    client_record = relationship("Client")
    plan_id = Column(String, ForeignKey("plans.id"), nullable=False)
    plan_record = relationship("Plan")
    status = Column(String, nullable=False)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)

class Task(Row):
    __tablename__ = "tasks"
    audit_id = Column(String, ForeignKey("audits.id"), nullable=False)
    audit_record = relationship("Audit")
    specialist_type = Column(String, nullable=False)
    status = Column(String, nullable=False)
    progress = Column(Integer, nullable=False)
    retry_count = Column(Integer, nullable=False)
    error_message = Column(String, nullable=True)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    logs = Column(JSON, nullable=False)

class Finding(Row):
    __tablename__ = "findings"
    audit_id = Column(String, ForeignKey("audits.id"), nullable=False)
    audit_record = relationship("Audit")
    issue_code = Column(String, nullable=False)
    affected_asset = Column(String, nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    severity = Column(Integer, nullable=False)
    business_impact = Column(Integer, nullable=False)
    confidence = Column(Integer, nullable=False)
    estimated_effort = Column(Integer, nullable=False)
    objective_alignment = Column(Integer, nullable=False)
    conversion_impact = Column(Integer, nullable=False)
    priority_score = Column(Numeric, nullable=False)
    priority_category = Column(String, nullable=False)
    recommendation = Column(String, nullable=False)
    department = Column(String, nullable=False)
    review = Column(String, nullable=True)
    is_simulated = Column(Boolean, nullable=False)

class Evidence(Row):
    __tablename__ = "evidence"
    audit_id = Column(String, ForeignKey("audits.id"), nullable=False)
    audit_record = relationship("Audit")
    task_id = Column(String, ForeignKey("tasks.id"), nullable=False)
    task_record = relationship("Task")
    source_tool = Column(String, nullable=False)
    source_asset = Column(String, nullable=False)
    observation = Column(String, nullable=False)
    supporting_data = Column(JSON, nullable=False)
    is_simulated = Column(Boolean, nullable=False)
    evidence_type = Column(String, nullable=False)

class FindingEvidence(Row):
    __tablename__ = "finding_evidence"
    finding_id = Column(String, ForeignKey("findings.id"), nullable=False)
    finding_record = relationship("Finding")
    evidence_id = Column(String, ForeignKey("evidence.id"), nullable=False)
    evidence_record = relationship("Evidence")

class Source(Row):
    __tablename__ = "finding_sources"
    finding_id = Column(String, ForeignKey("findings.id"), nullable=False)
    finding_record = relationship("Finding")
    task_id = Column(String, ForeignKey("tasks.id"), nullable=False)
    task_record = relationship("Task")
    original_id = Column(String, nullable=False)
    original_payload = Column(JSON, nullable=False)

class Report(Row):
    __tablename__ = "reports"
    audit_id = Column(String, ForeignKey("audits.id"), nullable=False)
    audit_record = relationship("Audit")
    version = Column(Integer, nullable=False)
    summary = Column(String, nullable=False)
    coverage = Column(JSON, nullable=False)
    status = Column(String, nullable=False)
    generated_at = Column(DateTime, nullable=False)
    snapshot = Column(JSON, nullable=False)
    __table_args__ = (UniqueConstraint("audit_id","version"),)

class Message(Row):
    __tablename__ = "messages"
    report_id = Column(String, ForeignKey("reports.id"), nullable=False)
    report_record = relationship("Report")
    role = Column(String, nullable=False)
    content = Column(String, nullable=False)
    evidence_references = Column(JSON, nullable=False)

class Approval(Row):
    __tablename__ = "approvals"
    plan_id = Column(String, ForeignKey("plans.id"), nullable=False)
    plan_record = relationship("Plan")
    plan_version = Column(Integer, nullable=False)
    approved_by = Column(String, ForeignKey("users.id"), nullable=False)
    approved_by_record = relationship("User")
    approval_status = Column(String, nullable=False)

class Decision(Row):
    __tablename__ = "decisions"
    audit_id = Column(String, ForeignKey("audits.id"), nullable=False)
    audit_record = relationship("Audit")
    actor_id = Column(String, ForeignKey("users.id"), nullable=False)
    actor_record = relationship("User")
    reason = Column(String, nullable=False)
    action = Column(String, nullable=False)
    specialist = Column(String, nullable=False)


