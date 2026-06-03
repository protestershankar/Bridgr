import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.dependencies import get_db
from app.schemas.job import JobResponse
from app.services.job_service import JobService

router = APIRouter(
    prefix="/jobs",
    tags=["Jobs"]
)

@router.get("", response_model=List[JobResponse])
async def get_all_jobs(db: AsyncSession = Depends(get_db)):
    return await JobService.list_all_jobs(db)

@router.get("/{id}", response_model=JobResponse)
async def get_job_by_id(id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    job = await JobService.get_job(db, id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job
