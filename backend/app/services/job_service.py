import uuid
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.job_repository import JobRepository
from app.models.job import ClientJob
from app.schemas.job import JobCreate, JobUpdate

class JobService:
    @staticmethod
    async def create_job(db: AsyncSession, job_data: JobCreate, client_id: uuid.UUID) -> ClientJob:
        # Ensure required_skills is populated from skills if required_skills is empty
        if not job_data.required_skills and job_data.skills:
            job_data.required_skills = job_data.skills
        return await JobRepository.create(db, job_data, client_id)

    @staticmethod
    async def get_job(db: AsyncSession, job_id: uuid.UUID) -> Optional[ClientJob]:
        return await JobRepository.get_by_id(db, job_id)

    @staticmethod
    async def list_client_jobs(db: AsyncSession, client_id: uuid.UUID) -> List[ClientJob]:
        return await JobRepository.list_by_client(db, client_id)

    @staticmethod
    async def list_all_jobs(db: AsyncSession) -> List[ClientJob]:
        return await JobRepository.list_all(db)

    @staticmethod
    async def update_job(db: AsyncSession, job_id: uuid.UUID, update_data: JobUpdate) -> Optional[ClientJob]:
        if update_data.skills and not update_data.required_skills:
            update_data.required_skills = update_data.skills
        return await JobRepository.update(db, job_id, update_data)
