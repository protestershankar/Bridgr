import uuid
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.listing import WorkerListing, ListingStatus
from app.schemas.listing import ListingCreate, ListingUpdate

class ListingRepository:
    @staticmethod
    async def create(db: AsyncSession, data: ListingCreate, admin_id: uuid.UUID) -> WorkerListing:
        db_listing = WorkerListing(
            client_job_id=data.client_job_id,
            worker_title=data.worker_title,
            worker_description=data.worker_description,
            client_budget=data.client_budget,
            worker_budget=data.worker_budget,
            margin_amount=data.margin_amount,
            margin_percentage=data.margin_percentage,
            visibility=data.visibility,
            status=data.status,
            created_by=admin_id,
        )
        db.add(db_listing)
        await db.commit()
        await db.refresh(db_listing)
        return db_listing

    @staticmethod
    async def get_by_id(db: AsyncSession, listing_id: uuid.UUID) -> Optional[WorkerListing]:
        result = await db.execute(select(WorkerListing).filter(WorkerListing.id == listing_id))
        return result.scalars().first()

    @staticmethod
    async def get_by_job_id(db: AsyncSession, job_id: uuid.UUID) -> Optional[WorkerListing]:
        result = await db.execute(select(WorkerListing).filter(WorkerListing.client_job_id == job_id))
        return result.scalars().first()

    @staticmethod
    async def list_active(db: AsyncSession) -> List[WorkerListing]:
        result = await db.execute(
            select(WorkerListing)
            .filter(WorkerListing.status == ListingStatus.active)
            .order_by(WorkerListing.created_at.desc())
        )
        return list(result.scalars().all())

    @staticmethod
    async def update(db: AsyncSession, listing_id: uuid.UUID, data: ListingUpdate) -> Optional[WorkerListing]:
        db_listing = await ListingRepository.get_by_id(db, listing_id)
        if not db_listing:
            return None
        
        update_dict = data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(db_listing, key, value)
            
        await db.commit()
        await db.refresh(db_listing)
        return db_listing

    @staticmethod
    async def delete(db: AsyncSession, listing_id: uuid.UUID) -> bool:
        db_listing = await ListingRepository.get_by_id(db, listing_id)
        if not db_listing:
            return False
        await db.delete(db_listing)
        await db.commit()
        return True
