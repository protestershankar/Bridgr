import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Float, Text, DateTime, ForeignKey, Enum, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import Base

class JobPriority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"

class JobStatus(str, enum.Enum):
    submitted = "submitted"
    under_review = "under_review"
    worker_listing_created = "worker_listing_created"
    assigned = "assigned"
    in_progress = "in_progress"
    completed = "completed"

class ClientJob(Base):
    __tablename__ = "client_jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    client_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    required_skills = Column(JSON, nullable=False, default=list) # List of strings
    skills = Column(JSON, nullable=True)
    
    budget = Column(Float, nullable=False)
    currency = Column(String, nullable=False, default="USD")
    deadline = Column(DateTime, nullable=False)
    
    timeline = Column(String, nullable=True)
    team_size = Column(String, nullable=True)
    deliverables = Column(Text, nullable=True)
    payment_type = Column(String, nullable=True)
    
    priority = Column(Enum(JobPriority), nullable=False, default=JobPriority.medium)
    status = Column(Enum(JobStatus), nullable=False, default=JobStatus.submitted)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationship
    client = relationship("User", backref="client_jobs", lazy="joined")
    worker_listings = relationship("WorkerListing", back_populates="client_job", cascade="all, delete-orphan")
