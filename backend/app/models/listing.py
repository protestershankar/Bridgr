import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Float, Text, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import Base

class ListingVisibility(str, enum.Enum):
    public = "public"
    invite_only = "invite_only"
    internal = "internal"

class ListingStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    archived = "archived"
    closed = "closed"

class WorkerListing(Base):
    __tablename__ = "worker_listings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    client_job_id = Column(UUID(as_uuid=True), ForeignKey("client_jobs.id", ondelete="CASCADE"), nullable=False)
    
    worker_title = Column(String, nullable=False)
    worker_description = Column(Text, nullable=False)
    
    client_budget = Column(Float, nullable=False)
    worker_budget = Column(Float, nullable=False)
    margin_amount = Column(Float, nullable=False)
    margin_percentage = Column(Float, nullable=False)
    
    visibility = Column(Enum(ListingVisibility), nullable=False, default=ListingVisibility.public)
    status = Column(Enum(ListingStatus), nullable=False, default=ListingStatus.draft)
    
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    client_job = relationship("ClientJob", back_populates="worker_listings")
    creator = relationship("User", backref="created_listings", foreign_keys=[created_by])
