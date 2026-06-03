import uuid
from typing import Optional, List, Dict, Any
from sqlalchemy.future import select
from sqlalchemy import func, or_, delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.worker import (
    WorkerProfile, 
    WorkerVerificationStatus, 
    WorkerTier, 
    WorkerDocument, 
    WorkerSkill, 
    Skill
)
from app.models.user import User

async def list_workers(
    db: AsyncSession,
    status: Optional[str] = None,
    skill: Optional[str] = None,
    search: Optional[str] = None,
    page: int = 1,
    limit: int = 20
):
    query = select(WorkerProfile).join(User, WorkerProfile.user_id == User.id)
    count_query = select(func.count(WorkerProfile.id)).join(User, WorkerProfile.user_id == User.id)

    # 1. Apply status filter
    if status:
        query = query.filter(WorkerProfile.verification_status == status)
        count_query = count_query.filter(WorkerProfile.verification_status == status)

    # 2. Apply skill filter
    if skill:
        skill_join_subquery = (
            select(WorkerSkill.worker_id)
            .join(Skill, WorkerSkill.skill_id == Skill.id)
            .filter(Skill.name.ilike(f"%{skill}%"))
            .subquery()
        )
        query = query.filter(WorkerProfile.id.in_(skill_join_subquery))
        count_query = count_query.filter(WorkerProfile.id.in_(skill_join_subquery))

    # 3. Apply search by name / email filter
    if search:
        search_filter = or_(
            User.email.ilike(f"%{search}%"),
            User.first_name.ilike(f"%{search}%"),
            User.last_name.ilike(f"%{search}%"),
            WorkerProfile.full_name.ilike(f"%{search}%")
        )
        query = query.filter(search_filter)
        count_query = count_query.filter(search_filter)

    # Calculate total count
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate and order by newest first
    offset = (page - 1) * limit
    query = query.offset(offset).limit(limit).order_by(WorkerProfile.created_at.desc())

    result = await db.execute(query)
    items = result.scalars().all()

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "items": items
    }

async def get_worker_detail(db: AsyncSession, worker_id: uuid.UUID) -> Optional[WorkerProfile]:
    result = await db.execute(
        select(WorkerProfile).filter(WorkerProfile.id == worker_id)
    )
    return result.scalars().first()

async def get_worker_profile_by_user_id(db: AsyncSession, user_id: uuid.UUID) -> Optional[WorkerProfile]:
    result = await db.execute(
        select(WorkerProfile).filter(WorkerProfile.user_id == user_id)
    )
    return result.scalars().first()

async def get_or_create_worker_profile(db: AsyncSession, user_id: uuid.UUID) -> WorkerProfile:
    result = await db.execute(
        select(WorkerProfile).filter(WorkerProfile.user_id == user_id)
    )
    profile = result.scalars().first()
    if not profile:
        profile = WorkerProfile(
            user_id=user_id,
            verification_status=WorkerVerificationStatus.pending,
            trust_score=50,
            tier=WorkerTier.newcomer
        )
        db.add(profile)
        await db.commit()
        await db.refresh(profile)
    return profile

async def save_onboarding_step(
    db: AsyncSession, 
    user_id: uuid.UUID, 
    step: int, 
    data: Dict[str, Any]
) -> WorkerProfile:
    profile = await get_or_create_worker_profile(db, user_id)

    if step == 1:
        profile.full_name = data.get("full_name")
        profile.phone = data.get("phone")
        profile.city = data.get("city")
        profile.dob = data.get("dob")
        
        # Sync User details too
        user_result = await db.execute(select(User).filter(User.id == user_id))
        user_obj = user_result.scalars().first()
        if user_obj:
            names = data.get("full_name", "").split(" ", 1)
            user_obj.first_name = names[0]
            if len(names) > 1:
                user_obj.last_name = names[1]
            db.add(user_obj)

    elif step == 2:
        profile.experience_years = data.get("experience_years")
        profile.expected_rate_min = data.get("expected_rate_min")
        profile.expected_rate_max = data.get("expected_rate_max")
        profile.bio = data.get("bio")

        # Delete existing skills
        await db.execute(delete(WorkerSkill).filter(WorkerSkill.worker_id == profile.id))
        
        # Add new skills
        for s_input in data.get("skills", []):
            skill_link = WorkerSkill(
                worker_id=profile.id,
                skill_id=s_input["skill_id"],
                proficiency_level=s_input.get("proficiency_level", "intermediate")
            )
            db.add(skill_link)

    elif step == 3:
        # Delete existing resume documents
        await db.execute(
            delete(WorkerDocument).filter(
                WorkerDocument.worker_id == profile.id, 
                WorkerDocument.doc_type == "resume"
            )
        )
        # Add new resume document
        resume_doc = WorkerDocument(
            worker_id=profile.id,
            doc_type="resume",
            filename=data.get("filename"),
            s3_key=data.get("s3_key")
        )
        db.add(resume_doc)

    elif step == 4:
        # Delete existing portfolio items
        await db.execute(
            delete(WorkerDocument).filter(
                WorkerDocument.worker_id == profile.id, 
                WorkerDocument.doc_type.in_(["portfolio_file", "portfolio_url", "portfolio"])
            )
        )
        # Add new portfolio items
        for item in data.get("portfolio_items", []):
            if item.get("url"):
                portfolio_doc = WorkerDocument(
                    worker_id=profile.id,
                    doc_type="portfolio_url",
                    filename=item.get("description") or "Portfolio Link",
                    s3_key=item["url"]
                )
                db.add(portfolio_doc)
            elif item.get("s3_key"):
                portfolio_doc = WorkerDocument(
                    worker_id=profile.id,
                    doc_type="portfolio_file",
                    filename=item.get("filename") or "Portfolio File",
                    s3_key=item["s3_key"]
                )
                db.add(portfolio_doc)

    elif step == 5:
        profile.id_proof_type = data.get("id_proof_type")
        
        # Delete existing ID documents
        await db.execute(
            delete(WorkerDocument).filter(
                WorkerDocument.worker_id == profile.id, 
                WorkerDocument.doc_type == "id_proof"
            )
        )
        # Add new ID document
        id_doc = WorkerDocument(
            worker_id=profile.id,
            doc_type="id_proof",
            filename=data.get("filename"),
            s3_key=data.get("s3_key")
        )
        db.add(id_doc)

    await db.commit()
    await db.refresh(profile)
    return profile

async def submit_for_review(db: AsyncSession, user_id: uuid.UUID) -> WorkerProfile:
    profile = await get_or_create_worker_profile(db, user_id)
    profile.verification_status = WorkerVerificationStatus.pending
    await db.commit()
    await db.refresh(profile)
    return profile

async def update_verification_status(
    db: AsyncSession,
    worker_id: uuid.UUID,
    status: str,
    admin_id: Optional[uuid.UUID] = None,
    rejection_reason: Optional[str] = None,
    verification_notes: Optional[str] = None
) -> Optional[WorkerProfile]:
    result = await db.execute(
        select(WorkerProfile).filter(WorkerProfile.id == worker_id)
    )
    worker = result.scalars().first()
    if not worker:
        return None

    try:
        worker.verification_status = WorkerVerificationStatus(status)
    except ValueError:
        raise ValueError(f"Invalid verification status value: {status}")

    worker.rejection_reason = rejection_reason
    worker.verification_notes = verification_notes
    worker.verified_by = admin_id
    worker.verified_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(worker)
    return worker

async def approve_worker(
    db: AsyncSession,
    worker_id: uuid.UUID,
    admin_id: uuid.UUID,
    notes: Optional[str] = None
) -> Optional[WorkerProfile]:
    return await update_verification_status(
        db=db,
        worker_id=worker_id,
        status="approved",
        admin_id=admin_id,
        verification_notes=notes
    )

async def reject_worker(
    db: AsyncSession,
    worker_id: uuid.UUID,
    admin_id: uuid.UUID,
    reason: str
) -> Optional[WorkerProfile]:
    return await update_verification_status(
        db=db,
        worker_id=worker_id,
        status="rejected",
        admin_id=admin_id,
        rejection_reason=reason
    )

async def flag_worker(
    db: AsyncSession,
    worker_id: uuid.UUID,
    admin_id: uuid.UUID,
    reason: str
) -> Optional[WorkerProfile]:
    return await update_verification_status(
        db=db,
        worker_id=worker_id,
        status="flagged",
        admin_id=admin_id,
        verification_notes=reason
    )
