import uuid
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from app.dependencies import get_db, require_role, get_current_user
from app.services import worker_service
from app.models.worker import WorkerProfile, WorkerVerificationStatus as VerificationStatus
from app.models.user import User
from app.schemas.admin import (
    WorkerListResponse,
    WorkerDetailResponse,
    UpdateVerificationRequest,
    DashboardStatsResponse,
    WorkerApproveRequest,
    WorkerRejectRequest,
    WorkerFlagRequest
)

router = APIRouter(
    prefix="/admin",
    tags=["Admin Panel"],
    dependencies=[Depends(require_role(["admin"]))]
)

@router.get("/workers", response_model=WorkerListResponse)
async def get_workers(
    status: Optional[str] = None,
    skill: Optional[str] = None,
    search: Optional[str] = None,
    page: int = 1,
    limit: int = 20,
    db: AsyncSession = Depends(get_db)
):
    results = await worker_service.list_workers(
        db=db,
        status=status,
        skill=skill,
        search=search,
        page=page,
        limit=limit
    )
    return results

@router.get("/workers/pending", response_model=WorkerListResponse)
async def get_pending_workers(
    page: int = 1,
    limit: int = 20,
    db: AsyncSession = Depends(get_db)
):
    results = await worker_service.list_workers(
        db=db,
        status="pending",
        page=page,
        limit=limit
    )
    return results

@router.get("/workers/{worker_id}", response_model=WorkerDetailResponse)
async def get_worker_by_id(worker_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    worker = await worker_service.get_worker_detail(db, worker_id)
    if not worker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Worker profile not found."
        )
    return worker

@router.patch("/workers/{worker_id}/verification", response_model=WorkerDetailResponse)
async def update_verification(
    worker_id: uuid.UUID,
    data: UpdateVerificationRequest,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(get_current_user)
):
    try:
        worker = await worker_service.update_verification_status(
            db=db,
            worker_id=worker_id,
            status=data.status,
            admin_id=admin_user.id,
            rejection_reason=data.rejection_reason,
            verification_notes=data.verification_notes
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

    if not worker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Worker profile not found."
        )
    return worker

@router.post("/workers/{worker_id}/approve", response_model=WorkerDetailResponse)
async def approve_worker(
    worker_id: uuid.UUID,
    data: WorkerApproveRequest,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(get_current_user)
):
    worker = await worker_service.approve_worker(
        db=db,
        worker_id=worker_id,
        admin_id=admin_user.id,
        notes=data.notes
    )
    if not worker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Worker profile not found."
        )
    return worker

@router.post("/workers/{worker_id}/reject", response_model=WorkerDetailResponse)
async def reject_worker(
    worker_id: uuid.UUID,
    data: WorkerRejectRequest,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(get_current_user)
):
    worker = await worker_service.reject_worker(
        db=db,
        worker_id=worker_id,
        admin_id=admin_user.id,
        reason=data.reason
    )
    if not worker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Worker profile not found."
        )
    return worker

@router.post("/workers/{worker_id}/flag", response_model=WorkerDetailResponse)
async def flag_worker(
    worker_id: uuid.UUID,
    data: WorkerFlagRequest,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(get_current_user)
):
    worker = await worker_service.flag_worker(
        db=db,
        worker_id=worker_id,
        admin_id=admin_user.id,
        reason=data.reason
    )
    if not worker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Worker profile not found."
        )
    return worker

@router.get("/dashboard/stats", response_model=DashboardStatsResponse)
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    # 1. Total workers
    total_workers_result = await db.execute(select(func.count(WorkerProfile.id)))
    total_workers = total_workers_result.scalar() or 0

    # 2. Pending verifications
    pending_count_result = await db.execute(
        select(func.count(WorkerProfile.id))
        .filter(WorkerProfile.verification_status == VerificationStatus.pending)
    )
    pending_count = pending_count_result.scalar() or 0

    # 3. Active projects and revenue placeholders
    active_projects = 12  # Mock statistic placeholder
    total_revenue_mtd = 0.0  # Placeholder as requested

    return DashboardStatsResponse(
        total_workers=total_workers,
        pending_verification_count=pending_count,
        active_projects=active_projects,
        total_revenue_mtd=total_revenue_mtd
    )

from app.repositories.job_repository import JobRepository
from app.schemas.job import JobResponse

@router.get("/jobs/{job_id}", response_model=JobResponse)
async def get_job_detail(
    job_id: uuid.UUID,
    db: AsyncSession = Depends(get_db)
):
    job = await JobRepository.get_by_id(db, job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client job listing not found."
        )
    return job

from app.repositories.listing_repository import ListingRepository
from app.schemas.listing import ListingCreate, ListingResponse, ListingStatus, ListingVisibility

@router.post("/jobs/{job_id}/publish", response_model=ListingResponse)
async def publish_job_conversion(
    job_id: uuid.UUID,
    data: dict,
    admin_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    job = await JobRepository.get_by_id(db, job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client job listing not found."
        )
    
    client_budget = float(data.get("clientBudget", job.budget))
    margin_percentage = float(data.get("marginPercentage", 15))
    margin_amount = (client_budget * margin_percentage) / 100
    worker_budget = client_budget - margin_amount
    
    listing_data = ListingCreate(
        client_job_id=job_id,
        worker_title=data.get("workerTitle", f"[Verified Contract] {job.title}"),
        worker_description=data.get("workerDescription", job.description),
        client_budget=client_budget,
        worker_budget=worker_budget,
        margin_amount=margin_amount,
        margin_percentage=margin_percentage,
        visibility=ListingVisibility(data.get("visibility", "public")),
        status=ListingStatus.active
    )
    
    db_listing = await ListingRepository.create(db, listing_data, admin_user.id)
    
    from app.schemas.job import JobUpdate, JobStatus
    await JobRepository.update(db, job_id, JobUpdate(status=JobStatus.worker_listing_created))
    
    return db_listing

@router.post("/jobs/{job_id}/draft", response_model=ListingResponse)
async def draft_job_conversion(
    job_id: uuid.UUID,
    data: dict,
    admin_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    job = await JobRepository.get_by_id(db, job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client job listing not found."
        )
        
    client_budget = float(data.get("clientBudget", job.budget))
    margin_percentage = float(data.get("marginPercentage", 15))
    margin_amount = (client_budget * margin_percentage) / 100
    worker_budget = client_budget - margin_amount
    
    listing_data = ListingCreate(
        client_job_id=job_id,
        worker_title=data.get("workerTitle", f"[Verified Contract] {job.title}"),
        worker_description=data.get("workerDescription", job.description),
        client_budget=client_budget,
        worker_budget=worker_budget,
        margin_amount=margin_amount,
        margin_percentage=margin_percentage,
        visibility=ListingVisibility(data.get("visibility", "public")),
        status=ListingStatus.draft
    )
    
    db_listing = await ListingRepository.create(db, listing_data, admin_user.id)
    return db_listing

from app.services.listing_service import CreateListingRequest, ListingService

@router.get("/client-jobs", response_model=List[JobResponse])
async def list_admin_client_jobs(
    db: AsyncSession = Depends(get_db)
):
    return await JobRepository.list_all(db)

@router.get("/client-jobs/{id}", response_model=JobResponse)
async def get_admin_client_job(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db)
):
    job = await JobRepository.get_by_id(db, id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client job not found"
        )
    return job

@router.post("/client-jobs/{id}/create-listing", response_model=ListingResponse)
async def create_listing_from_job(
    id: uuid.UUID,
    req: CreateListingRequest,
    admin_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    try:
        listing = await ListingService.create_listing_from_client_job(db, id, req, admin_user.id)
        return listing
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
