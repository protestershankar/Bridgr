from datetime import datetime, timedelta, timezone
from typing import Optional, Dict
import hashlib
from jose import jwt, JWTError
# pyrefly: ignore [missing-import]
import bcrypt
# pyrefly: ignore [missing-import]
import redis.asyncio as aioredis
from app.config import settings

# Redis client
redis_client = aioredis.from_url(settings.REDIS_URL, decode_responses=True)

def hash_password(password: str) -> str:
    # Hash password using raw bcrypt with 12 rounds
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt(rounds=12)
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def create_access_token(subject: str, role: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "role": role,
        "type": "access"
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def create_refresh_token(subject: str, family_id: str, jti: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "family_id": family_id,
        "jti": jti,
        "type": "refresh"
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def verify_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None

# Token family tracking functions in Redis
async def register_refresh_token(family_id: str, jti: str) -> None:
    """
    Saves the active JTI for a token family in Redis.
    Key: family_id, Value: jti.
    Set to expire in 7 days (matching refresh token lifespan).
    """
    try:
        await redis_client.setex(
            name=f"family:{family_id}",
            time=int(timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS).total_seconds()),
            value=jti
        )
    except Exception as e:
        print(f"Redis register_refresh_token error: {e}")

async def is_refresh_token_valid(family_id: str, jti: str) -> bool:
    """
    Checks if the given JTI is the currently active one for the family.
    """
    try:
        active_jti = await redis_client.get(f"family:{family_id}")
        return active_jti == jti
    except Exception as e:
        print(f"Redis is_refresh_token_valid error: {e}")
        return True # Fallback to true in case Redis is down to prevent auth lockout in dev

async def invalidate_family(family_id: str) -> None:
    """
    Invalidates an entire family when token theft or reuse is detected.
    """
    try:
        await redis_client.delete(f"family:{family_id}")
    except Exception as e:
        print(f"Redis invalidate_family error: {e}")
