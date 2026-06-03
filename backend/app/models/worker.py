import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, Text, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import Base

class WorkerVerificationStatus(str, enum.Enum):
    pending = "pending"
    under_review = "under_review"
    approved = "approved"
    rejected = "rejected"
    flagged = "flagged"
    suspended = "suspended"

class WorkerTier(str, enum.Enum):
    newcomer = "newcomer"
    verified = "verified"
    certified = "certified"
    pro = "pro"
    elite = "elite"

class WorkerProfile(Base):
    __tablename__ = "worker_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    full_name = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    city = Column(String, nullable=True)
    dob = Column(String, nullable=True)
    bio = Column(Text, nullable=True)
    experience_years = Column(String, nullable=True)
    expected_rate_min = Column(Float, nullable=True)
    expected_rate_max = Column(Float, nullable=True)
    
    verification_status = Column(
        Enum(WorkerVerificationStatus), 
        default=WorkerVerificationStatus.pending, 
        nullable=False
    )
    trust_score = Column(Integer, default=50, nullable=False)
    tier = Column(Enum(WorkerTier), default=WorkerTier.newcomer, nullable=False)
    
    admin_notes = Column(Text, nullable=True)
    id_proof_type = Column(String, nullable=True)
    id_verified_at = Column(DateTime, nullable=True)

    # Verification workflow fields
    verification_notes = Column(Text, nullable=True)
    verified_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    verified_at = Column(DateTime, nullable=True)
    rejection_reason = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", backref="worker_profile_new", lazy="joined", foreign_keys=[user_id])
    verifier = relationship("User", backref="verified_worker_profiles", foreign_keys=[verified_by])
    documents = relationship("WorkerDocument", back_populates="worker_profile", cascade="all, delete-orphan", lazy="selectin")
    skills = relationship("WorkerSkill", back_populates="worker_profile", cascade="all, delete-orphan", lazy="selectin")

class WorkerDocument(Base):
    __tablename__ = "worker_documents"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    worker_id = Column(UUID(as_uuid=True), ForeignKey("worker_profiles.id", ondelete="CASCADE"), nullable=False)
    
    doc_type = Column(String, nullable=False) # resume / id_proof / portfolio
    filename = Column(String, nullable=False)
    s3_key = Column(String, nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    worker_profile = relationship("WorkerProfile", back_populates="documents")

    @property
    def file_url(self) -> str:
        if self.doc_type == "portfolio_url":
            return self.s3_key
        from app.core.storage import generate_presigned_url
        return generate_presigned_url(self.s3_key)

class WorkerSkill(Base):
    __tablename__ = "worker_skills"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    worker_id = Column(UUID(as_uuid=True), ForeignKey("worker_profiles.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(UUID(as_uuid=True), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    proficiency_level = Column(String, default="intermediate", nullable=False)

    worker_profile = relationship("WorkerProfile", back_populates="skills")
    skill = relationship("Skill", lazy="joined")

class Skill(Base):
    __tablename__ = "skills"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
