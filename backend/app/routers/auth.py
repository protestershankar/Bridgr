from typing import Optional
from fastapi import APIRouter, Depends, Response, Request, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db_session
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    RefreshTokenRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    UserResponse
)
from app.services import auth_service
from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.core.security import verify_token, invalidate_family

router = APIRouter(prefix="/auth", tags=["Authentication"])

COOKIE_NAME = "refresh_token"

def set_refresh_cookie(response: Response, refresh_token: str) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=False, # Set to True in production (requires HTTPS)
        samesite="lax",
        max_age=7 * 24 * 3600, # 7 days
        path="/"
    )

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    user = await auth_service.register_worker(db, data)
    return user

@router.post("/login")
async def login(data: LoginRequest, response: Response, db: AsyncSession = Depends(get_db)):
    access_token, refresh_token, user = await auth_service.login(db, data.email, data.password)
    
    # Set HttpOnly refresh token cookie
    set_refresh_cookie(response, refresh_token)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse.from_orm(user)
    }

@router.post("/refresh")
async def refresh(request: Request, response: Response, body: Optional[RefreshTokenRequest] = None, db: AsyncSession = Depends(get_db)):
    # 1. Read refresh token from HttpOnly cookie
    refresh_token_str = request.cookies.get(COOKIE_NAME)
    
    # 2. Fallback to request body if cookie is missing
    if not refresh_token_str and body:
        refresh_token_str = body.refresh_token
        
    if not refresh_token_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is missing from requests."
        )
        
    new_access, new_refresh, user = await auth_service.refresh_token(db, refresh_token_str)
    
    # Set updated HttpOnly refresh token cookie (token rotation)
    set_refresh_cookie(response, new_refresh)
    
    return {
        "access_token": new_access,
        "token_type": "bearer",
        "user": UserResponse.from_orm(user)
    }

@router.post("/logout")
async def logout(request: Request, response: Response):
    refresh_token_str = request.cookies.get(COOKIE_NAME)
    if refresh_token_str:
        payload = verify_token(refresh_token_str)
        if payload:
            family_id = payload.get("family_id")
            if family_id:
                await invalidate_family(family_id)
                
    # Delete the HttpOnly cookie by setting max-age to 0
    response.delete_cookie(key=COOKIE_NAME, path="/")
    return {"message": "Logged out successfully"}

@router.post("/verify-email/{token}")
async def verify_email(token: str, db: AsyncSession = Depends(get_db)):
    await auth_service.verify_email(db, token)
    return {"message": "Email verified successfully."}

@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    await auth_service.forgot_password(db, data.email)
    return {"message": "If the email exists, a password reset link has been dispatched."}

@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    await auth_service.reset_password(db, data.token, data.new_password)
    return {"message": "Password reset successfully completed."}

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user
