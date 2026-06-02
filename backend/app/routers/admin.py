import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from app.dependencies import get_db, require_role
from app.services import worker_service
from app.models.worker import WorkerProfile, WorkerVerificationStatus as VerificationStatus
from app.schemas.admin import (
    WorkerListResponse,
    WorkerDetailResponse,
    UpdateVerificationRequest,
    DashboardStatsResponse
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

@router.get("/workers/{id}", response_model=WorkerDetailResponse)
async def get_worker_by_id(id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    worker = await worker_service.get_worker_detail(db, id)
    if not worker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Worker profile not found."
        )
    return worker

@router.patch("/workers/{id}/verification", response_model=WorkerDetailResponse)
async def update_verification(
    id: uuid.UUID,
    data: UpdateVerificationRequest,
    db: AsyncSession = Depends(get_db)
):
    try:
        worker = await worker_service.update_verification_status(
            db=db,
            worker_id=id,
            status=data.status,
            reason=data.reason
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
