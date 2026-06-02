from pydantic import BaseModel, EmailStr
from typing import Optional, List
from uuid import UUID
from datetime import datetime
from app.models.worker import WorkerVerificationStatus as VerificationStatus

class SkillResponse(BaseModel):
    id: UUID
    name: str

    class Config:
        from_attributes = True

class DocumentResponse(BaseModel):
    id: UUID
    filename: str
    file_url: str
    created_at: datetime

    class Config:
        from_attributes = True

class UserShortResponse(BaseModel):
    id: UUID
    email: EmailStr
    first_name: Optional[str] = None
    last_name: Optional[str] = None

    class Config:
        from_attributes = True

class WorkerListItem(BaseModel):
    id: UUID
    user: UserShortResponse
    city: Optional[str] = None
    verification_status: VerificationStatus
    created_at: datetime
    skills: List[SkillResponse]

    class Config:
        from_attributes = True

class WorkerListResponse(BaseModel):
    total: int
    page: int
    limit: int
    items: List[WorkerListItem]

class WorkerDetailResponse(BaseModel):
    id: UUID
    user: UserShortResponse
    phone: Optional[str] = None
    city: Optional[str] = None
    bio: Optional[str] = None
    experience: Optional[str] = None
    verification_status: VerificationStatus
    verification_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    skills: List[SkillResponse]
    documents: List[DocumentResponse]

    class Config:
        from_attributes = True

class UpdateVerificationRequest(BaseModel):
    status: str
    reason: Optional[str] = None

class DashboardStatsResponse(BaseModel):
    total_workers: int
    pending_verification_count: int
    active_projects: int
    total_revenue_mtd: float
