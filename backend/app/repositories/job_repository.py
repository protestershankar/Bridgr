import uuid
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.job import ClientJob
from app.schemas.job import JobCreate, JobUpdate

class JobRepository:
    @staticmethod
    async def create(db: AsyncSession, job_data: JobCreate, client_id: uuid.UUID) -> ClientJob:
        db_job = ClientJob(
            client_id=client_id,
            title=job_data.title,
            description=job_data.description,
            required_skills=job_data.required_skills,
            skills=job_data.skills or job_data.required_skills,
            budget=job_data.budget,
            currency=job_data.currency,
            deadline=job_data.deadline,
            priority=job_data.priority,
            timeline=job_data.timeline,
            team_size=job_data.team_size,
            deliverables=job_data.deliverables,
            payment_type=job_data.payment_type
        )
        db.add(db_job)
        await db.commit()
        await db.refresh(db_job)
        return db_job

    @staticmethod
    async def get_by_id(db: AsyncSession, job_id: uuid.UUID) -> Optional[ClientJob]:
        result = await db.execute(select(ClientJob).filter(ClientJob.id == job_id))
        return result.scalars().first()

    @staticmethod
    async def list_all(db: AsyncSession) -> List[ClientJob]:
        result = await db.execute(select(ClientJob).order_by(ClientJob.created_at.desc()))
        return list(result.scalars().all())

    @staticmethod
    async def list_by_client(db: AsyncSession, client_id: uuid.UUID) -> List[ClientJob]:
        result = await db.execute(
            select(ClientJob)
            .filter(ClientJob.client_id == client_id)
            .order_by(ClientJob.created_at.desc())
        )
        return list(result.scalars().all())

    @staticmethod
    async def update(db: AsyncSession, job_id: uuid.UUID, update_data: JobUpdate) -> Optional[ClientJob]:
        db_job = await JobRepository.get_by_id(db, job_id)
        if not db_job:
            return None
        
        update_dict = update_data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(db_job, key, value)
            
        await db.commit()
        await db.refresh(db_job)
        return db_job

    @staticmethod
    async def delete(db: AsyncSession, job_id: uuid.UUID) -> bool:
        db_job = await JobRepository.get_by_id(db, job_id)
        if not db_job:
            return False
        await db.delete(db_job)
        await db.commit()
        return True
