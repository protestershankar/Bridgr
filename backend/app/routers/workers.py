import os
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.dependencies import get_db, require_role
from app.models.user import User
from app.models.worker import Skill
from app.services import worker_service
from app.schemas.worker import (
    WorkerProfileResponse,
    OnboardingStep1,
    OnboardingStep2,
    OnboardingStep3,
    OnboardingStep4,
    OnboardingStep5,
    PresignedUrlRequest,
    PresignedUrlResponse,
    SkillResponse
)

router = APIRouter(
    prefix="/workers",
    tags=["Worker Portal"]
)

@router.get("/skills", response_model=List[SkillResponse])
async def get_skills(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Skill))
    skills = result.scalars().all()
    if not skills:
        # Seed 20 common skills
        default_skills = [
            "Python", "JavaScript", "TypeScript", "React", "Node.js", 
            "FastAPI", "SQLAlchemy", "PostgreSQL", "Tailwind CSS", "Next.js", 
            "Docker", "AWS", "Git", "HTML5/CSS3", "Vue.js", 
            "Django", "GraphQL", "MongoDB", "Redux", "Zustand"
        ]
        for name in default_skills:
            db.add(Skill(name=name))
        await db.commit()
        result = await db.execute(select(Skill))
        skills = result.scalars().all()
    return skills

@router.get("/me", response_model=WorkerProfileResponse)
async def get_my_profile(
    current_user: User = Depends(require_role(["worker"])),
    db: AsyncSession = Depends(get_db)
):
    profile = await worker_service.get_or_create_worker_profile(db, current_user.id)
    return profile

@router.patch("/me/step/{step_number}", response_model=WorkerProfileResponse)
async def patch_onboarding_step(
    step_number: int,
    data: dict,
    current_user: User = Depends(require_role(["worker"])),
    db: AsyncSession = Depends(get_db)
):
    try:
        if step_number == 1:
            validated = OnboardingStep1(**data)
        elif step_number == 2:
            validated = OnboardingStep2(**data)
        elif step_number == 3:
            validated = OnboardingStep3(**data)
        elif step_number == 4:
            validated = OnboardingStep4(**data)
        elif step_number == 5:
            validated = OnboardingStep5(**data)
        else:
            raise HTTPException(status_code=400, detail="Invalid step number. Choose between 1-5.")
    except Exception as e:
        raise HTTPException(status_code=422, detail=str(e))

    profile = await worker_service.save_onboarding_step(
        db=db,
        user_id=current_user.id,
        step=step_number,
        data=validated.model_dump()
    )
    return profile

@router.post("/me/upload-url", response_model=PresignedUrlResponse)
async def get_worker_upload_url(
    req: PresignedUrlRequest,
    current_user: User = Depends(require_role(["worker"]))
):
    clean_filename = req.filename.replace(" ", "_")
    s3_key = f"{current_user.id}/{req.doc_type}/{uuid.uuid4()}-{clean_filename}"
    from app.core.storage import generate_presigned_put_url
    upload_url = generate_presigned_put_url(s3_key)
    return PresignedUrlResponse(upload_url=upload_url, s3_key=s3_key)

@router.post("/me/submit", response_model=WorkerProfileResponse)
async def submit_profile(
    current_user: User = Depends(require_role(["worker"])),
    db: AsyncSession = Depends(get_db)
):
    profile = await worker_service.submit_for_review(db, current_user.id)
    return profile

# --- Fallbacks for local environment testing ---
@router.put("/me/upload-local/{s3_key:path}")
async def upload_local_file(s3_key: str, request: Request):
    content = await request.body()
    from app.core.storage import upload_file
    upload_file(content, s3_key)
    return {"message": "File uploaded locally", "s3_key": s3_key}

@router.get("/download/{s3_key:path}")
async def download_local_file(s3_key: str):
    from app.core.storage import UPLOAD_DIR
    local_path = os.path.join(UPLOAD_DIR, s3_key)
    if not os.path.exists(local_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(local_path)
