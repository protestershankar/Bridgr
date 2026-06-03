from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.models.job import JobPriority, JobStatus

class JobCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=255)
    category: Optional[str] = None
    description: str = Field(..., min_length=20)
    required_skills: List[str] = Field(default_factory=list)
    skills: Optional[List[str]] = Field(default_factory=list)
    budget: float = Field(..., gt=0)
    currency: str = Field(default="USD", min_length=3, max_length=3)
    deadline: datetime
    deliverables: Optional[str] = None
    timeline: Optional[str] = None
    team_size: Optional[str] = None
    payment_type: Optional[str] = None
    priority: JobPriority = JobPriority.medium

class JobUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=5, max_length=255)
    category: Optional[str] = None
    description: Optional[str] = Field(None, min_length=20)
    required_skills: Optional[List[str]] = None
    skills: Optional[List[str]] = None
    budget: Optional[float] = Field(None, gt=0)
    currency: Optional[str] = Field(None, min_length=3, max_length=3)
    deadline: Optional[datetime] = None
    deliverables: Optional[str] = None
    timeline: Optional[str] = None
    team_size: Optional[str] = None
    payment_type: Optional[str] = None
    priority: Optional[JobPriority] = None
    status: Optional[JobStatus] = None

class JobResponse(BaseModel):
    id: UUID
    client_id: UUID
    title: str
    description: str
    required_skills: List[str]
    skills: Optional[List[str]] = None
    budget: float
    currency: str
    deadline: datetime
    timeline: Optional[str] = None
    team_size: Optional[str] = None
    deliverables: Optional[str] = None
    payment_type: Optional[str] = None
    priority: JobPriority
    status: JobStatus
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
