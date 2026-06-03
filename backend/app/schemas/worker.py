# pyrefly: ignore [missing-import]
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime
from app.models.worker import WorkerVerificationStatus, WorkerTier

class OnboardingStep1(BaseModel):
    full_name: str = Field(..., min_length=2)
    phone: str = Field(..., min_length=8)
    city: str = Field(..., min_length=2)
    dob: str = Field(..., description="Date of Birth (YYYY-MM-DD)")

class OnboardingSkillInput(BaseModel):
    skill_id: UUID
    proficiency_level: Optional[str] = "intermediate"

class OnboardingStep2(BaseModel):
    skills: List[OnboardingSkillInput]
    experience_years: str # e.g. "<1", "1-2", "2-5", "5-10", "10+"
    expected_rate_min: float = Field(..., ge=0)
    expected_rate_max: float = Field(..., ge=0)
    bio: str = Field(..., min_length=50)

class OnboardingStep3(BaseModel):
    filename: str
    s3_key: str

class PortfolioItemInput(BaseModel):
    url: Optional[str] = None
    filename: Optional[str] = None
    s3_key: Optional[str] = None
    description: Optional[str] = None

class OnboardingStep4(BaseModel):
    portfolio_items: List[PortfolioItemInput] = Field(default_factory=list)

class OnboardingStep5(BaseModel):
    id_proof_type: str # Aadhaar / PAN / Passport / Driving License
    filename: str
    s3_key: str

class UserShortResponse(BaseModel):
    id: UUID
    email: EmailStr
    first_name: Optional[str] = None
    last_name: Optional[str] = None

    class Config:
        from_attributes = True

class WorkerSkillResponse(BaseModel):
    id: UUID
    name: str

    class Config:
        from_attributes = True

class WorkerSkillItem(BaseModel):
    skill: WorkerSkillResponse
    proficiency_level: str

    class Config:
        from_attributes = True

class WorkerDocumentItem(BaseModel):
    id: UUID
    doc_type: str
    filename: str
    file_url: str
    uploaded_at: datetime

    class Config:
        from_attributes = True

class WorkerProfileResponse(BaseModel):
    id: UUID
    user_id: UUID
    user: UserShortResponse
    full_name: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None
    dob: Optional[str] = None
    bio: Optional[str] = None
    experience_years: Optional[str] = None
    expected_rate_min: Optional[float] = None
    expected_rate_max: Optional[float] = None
    verification_status: WorkerVerificationStatus
    trust_score: int
    tier: WorkerTier
    id_proof_type: Optional[str] = None
    admin_notes: Optional[str] = None
    verified_at: Optional[datetime] = None
    verified_by: Optional[UUID] = None
    rejection_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    skills: List[WorkerSkillItem]
    documents: List[WorkerDocumentItem]

    class Config:
        from_attributes = True

class WorkerVerificationUpdate(BaseModel):
    verification_status: WorkerVerificationStatus
    admin_notes: Optional[str] = None
    rejection_reason: Optional[str] = None

class PresignedUrlRequest(BaseModel):
    doc_type: str # resume / id_proof / portfolio
    filename: str

class PresignedUrlResponse(BaseModel):
    upload_url: str
    s3_key: str

class SkillResponse(BaseModel):
    id: UUID
    name: str

    class Config:
        from_attributes = True
