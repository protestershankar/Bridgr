import uuid
import secrets
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from jose import jwt, JWTError

from app.config import settings
from app.models.user import User, UserRole
from app.schemas.auth import RegisterRequest
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    verify_token,
    register_refresh_token,
    is_refresh_token_valid,
    invalidate_family,
    redis_client
)
from app.core.email import send_verification_email, send_otp_email

def create_verification_token(email: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(hours=24)
    to_encode = {
        "exp": expire,
        "sub": email,
        "type": "verify"
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

async def register_worker(db: AsyncSession, data: RegisterRequest) -> User:
    # Check if user already exists
    result = await db.execute(select(User).filter(User.email == data.email))
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address is already registered."
        )

    # Hash the password and save the worker user
    hashed = hash_password(data.password)
    new_user = User(
        email=data.email,
        password_hash=hashed,
        role=data.role,
        first_name=data.first_name,
        last_name=data.last_name,
        is_email_verified=False,
        is_active=True
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    # Generate and send email verification token
    verification_token = create_verification_token(data.email)
    send_verification_email(data.email, verification_token)

    return new_user

async def login(db: AsyncSession, email: str, password: str) -> tuple[str, str, User]:
    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalars().first()
    
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password credentials."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated."
        )

    # Update login timestamp
    user.last_login_at = datetime.utcnow()
    await db.commit()
    await db.refresh(user)

    # Create family_id and jti for token family tracking
    family_id = str(uuid.uuid4())
    jti = str(uuid.uuid4())

    access_token = create_access_token(str(user.id), user.role.value)
    refresh_token = create_refresh_token(str(user.id), family_id, jti)

    # Register active JTI in Redis
    await register_refresh_token(family_id, jti)

    return access_token, refresh_token, user

async def refresh_token(db: AsyncSession, refresh_token_str: str) -> tuple[str, str, User]:
    payload = verify_token(refresh_token_str)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token."
        )

    user_id = payload.get("sub")
    family_id = payload.get("family_id")
    jti = payload.get("jti")

    if not user_id or not family_id or not jti:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token claims are corrupted."
        )

    # Verify if active session token family is valid (not replayed)
    is_valid = await is_refresh_token_valid(family_id, jti)
    if not is_valid:
        # Replay attack detected: revoke the family session to secure user account
        await invalidate_family(family_id)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token reuse detected. All sessions revoked."
        )

    # Fetch User
    result = await db.execute(select(User).filter(User.id == user_id))
    user = result.scalars().first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User session is invalid or deactivated."
        )

    # Rotate Refresh Token
    new_jti = str(uuid.uuid4())
    new_access_token = create_access_token(str(user.id), user.role.value)
    new_refresh_token = create_refresh_token(str(user.id), family_id, new_jti)

    # Register new active JTI in Redis
    await register_refresh_token(family_id, new_jti)

    return new_access_token, new_refresh_token, user

async def verify_email(db: AsyncSession, token: str) -> User:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "verify":
            raise HTTPException(status_code=400, detail="Invalid token type.")
        email = payload.get("sub")
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification token has expired or is invalid."
        )

    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalars().first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User not found associated with this token."
        )

    if user.is_email_verified:
        return user

    user.is_email_verified = True
    await db.commit()
    await db.refresh(user)
    return user

async def forgot_password(db: AsyncSession, email: str) -> None:
    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalars().first()
    
    # Standard security protocol: always return 200/success even if email is missing to prevent user enumeration
    if not user:
        return

    # Generate numeric or secure string OTP
    otp = secrets.token_hex(16)
    
    # Store token in Redis mapped to email (expires in 15 minutes)
    try:
        await redis_client.setex(
            name=f"reset_token:{otp}",
            time=900,  # 15 minutes
            value=email
        )
    except Exception as e:
        print(f"Redis error storing reset token: {e}")

    # Dispatch email
    send_otp_email(email, otp)

async def reset_password(db: AsyncSession, token: str, new_password: str) -> User:
    email = None
    
    # 1. Attempt Redis query
    try:
        email = await redis_client.get(f"reset_token:{token}")
        if email:
            await redis_client.delete(f"reset_token:{token}")
    except Exception as e:
        print(f"Redis error querying reset token: {e}")

    # 2. Check JWT fallback (in case token is JWT-based)
    if not email:
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            if payload.get("type") == "reset":
                email = payload.get("sub")
        except JWTError:
            pass

    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset password token."
        )

    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalars().first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User account no longer exists."
        )

    # Hash new password
    user.password_hash = hash_password(new_password)
    await db.commit()
    await db.refresh(user)
    
    return user
