from pydantic import BaseModel, Field
from typing import Optional
from uuid import UUID
from datetime import datetime
from app.models.listing import ListingVisibility, ListingStatus

class ListingCreate(BaseModel):
    client_job_id: UUID
    worker_title: str = Field(..., min_length=5, max_length=255)
    worker_description: str = Field(..., min_length=20)
    client_budget: float = Field(..., gt=0)
    worker_budget: float = Field(..., gt=0)
    margin_amount: float = Field(..., ge=0)
    margin_percentage: float = Field(..., ge=0, le=100)
    visibility: ListingVisibility = ListingVisibility.public
    status: ListingStatus = ListingStatus.draft

class ListingUpdate(BaseModel):
    worker_title: Optional[str] = Field(None, min_length=5, max_length=255)
    worker_description: Optional[str] = Field(None, min_length=20)
    client_budget: Optional[float] = Field(None, gt=0)
    worker_budget: Optional[float] = Field(None, gt=0)
    margin_amount: Optional[float] = Field(None, ge=0)
    margin_percentage: Optional[float] = Field(None, ge=0, le=100)
    visibility: Optional[ListingVisibility] = None
    status: Optional[ListingStatus] = None

class ListingResponse(BaseModel):
    id: UUID
    client_job_id: UUID
    worker_title: str
    worker_description: str
    client_budget: float
    worker_budget: float
    margin_amount: float
    margin_percentage: float
    visibility: ListingVisibility
    status: ListingStatus
    created_by: Optional[UUID]
    created_at: datetime

    class Config:
        from_attributes = True
