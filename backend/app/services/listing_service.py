import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.job_repository import JobRepository
from app.repositories.listing_repository import ListingRepository
from app.schemas.listing import ListingCreate, ListingStatus, ListingVisibility
from app.schemas.job import JobUpdate, JobStatus
from app.models.listing import WorkerListing
from pydantic import BaseModel, Field

class CreateListingRequest(BaseModel):
    worker_title: str = Field(..., min_length=5)
    worker_description: str = Field(..., min_length=20)
    worker_budget: float = Field(..., gt=0)
    margin_percentage: float = Field(..., ge=0, le=100)

class ListingService:
    @staticmethod
    async def create_listing_from_client_job(
        db: AsyncSession,
        job_id: uuid.UUID,
        req: CreateListingRequest,
        admin_id: uuid.UUID
    ) -> WorkerListing:
        job = await JobRepository.get_by_id(db, job_id)
        if not job:
            raise ValueError("Client job listing not found")
            
        client_budget = job.budget
        worker_budget = req.worker_budget
        margin_amount = client_budget - worker_budget
        
        listing_payload = ListingCreate(
            client_job_id=job_id,
            worker_title=req.worker_title,
            worker_description=req.worker_description,
            client_budget=client_budget,
            worker_budget=worker_budget,
            margin_amount=margin_amount,
            margin_percentage=req.margin_percentage,
            visibility=ListingVisibility.public,
            status=ListingStatus.active
        )
        
        listing = await ListingRepository.create(db, listing_payload, admin_id)
        
        # Advance original client job status
        await JobRepository.update(db, job_id, JobUpdate(status=JobStatus.worker_listing_created))
        return listing
