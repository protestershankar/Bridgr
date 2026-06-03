from pydantic import BaseModel
from uuid import UUID
from typing import Optional
from datetime import datetime

class ClientProfileBase(BaseModel):
    company_name: Optional[str] = None
    industry: Optional[str] = None
    bio: Optional[str] = None

class ClientProfileCreate(ClientProfileBase):
    pass

class ClientProfileUpdate(ClientProfileBase):
    pass

class ClientProfileResponse(ClientProfileBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
