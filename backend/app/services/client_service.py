import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.client_profile import ClientProfile

class ClientService:
    @staticmethod
    async def get_or_create_profile(db: AsyncSession, user_id: uuid.UUID) -> ClientProfile:
        result = await db.execute(
            select(ClientProfile).filter(ClientProfile.user_id == user_id)
        )
        profile = result.scalars().first()
        if not profile:
            profile = ClientProfile(user_id=user_id)
            db.add(profile)
            await db.commit()
            await db.refresh(profile)
        return profile
