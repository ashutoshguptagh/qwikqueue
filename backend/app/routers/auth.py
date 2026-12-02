from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from app.database import get_supabase_admin_client, get_supabase_client
from app.dependencies import get_current_admin

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class AdminRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=2, max_length=100)
    organization_name: str = Field(..., min_length=2, max_length=120)


class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_admin(payload: AdminRegisterRequest):
    """Register a new admin using Supabase Auth and create their admin_profiles record."""
    supabase = get_supabase_client()
    admin_db = get_supabase_admin_client()

    try:
        auth_response = supabase.auth.sign_up(
            {"email": payload.email, "password": payload.password}
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Registration failed: {exc}",
        )

    user = auth_response.user
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not create user in Supabase Auth.",
        )

    profile_data = {
        "id": user.id,
        "email": payload.email,
        "full_name": payload.full_name,
        "organization_name": payload.organization_name,
    }
    admin_db.table("admin_profiles").insert(profile_data).execute()

    return {
        "message": "Admin registered successfully.",
        "user": profile_data,
        "access_token": auth_response.session.access_token if auth_response.session else None,
    }


@router.post("/login")
def login_admin(payload: AdminLoginRequest):
    """Authenticate an admin with email and password via Supabase Auth."""
    supabase = get_supabase_client()
    try:
        auth_response = supabase.auth.sign_in_with_password(
            {"email": payload.email, "password": payload.password}
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid email or password: {exc}",
        )

    if not auth_response.session or not auth_response.user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed.",
        )

    return {
        "access_token": auth_response.session.access_token,
        "refresh_token": auth_response.session.refresh_token,
        "token_type": "bearer",
        "user_id": auth_response.user.id,
        "email": auth_response.user.email,
    }


@router.post("/logout")
def logout_admin(current_admin: dict = Depends(get_current_admin)):
    """Log out the current admin."""
    supabase = get_supabase_client()
    try:
        supabase.auth.sign_out()
    except Exception:
        pass
    return {"message": f"Admin {current_admin['email']} logged out successfully."}


@router.get("/me")
def get_me(current_admin: dict = Depends(get_current_admin)):
    """Return the currently logged-in admin's profile."""
    return {"admin": current_admin}
