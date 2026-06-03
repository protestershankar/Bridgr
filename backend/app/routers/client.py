import uuid
from typing import List
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.dependencies import get_db, require_role
from app.models.user import User
from app.schemas.job import JobCreate, JobResponse
from app.services.job_service import JobService

router = APIRouter(
    prefix="/client",
    tags=["Client Portal"]
)

@router.post("/jobs", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job(
    data: JobCreate,
    current_user: User = Depends(require_role(["client"])),
    db: AsyncSession = Depends(get_db)
):
    print(f"Received job brief submission from client {current_user.email}: {data.title}")
    db_job = await JobService.create_job(db, data, current_user.id)
    return db_job

@router.get("/jobs", response_model=List[JobResponse])
async def list_jobs(
    current_user: User = Depends(require_role(["client"])),
    db: AsyncSession = Depends(get_db)
):
    jobs = await JobService.list_client_jobs(db, current_user.id)
    return jobs

@router.get("/jobs/{id}", response_model=JobResponse)
async def get_job_detail(
    id: uuid.UUID,
    current_user: User = Depends(require_role(["client"])),
    db: AsyncSession = Depends(get_db)
):
    job = await JobService.get_job(db, id)
    if not job or job.client_id != current_user.id:
        raise HTTPException(status_code=404, detail="Client job not found")
    return job
