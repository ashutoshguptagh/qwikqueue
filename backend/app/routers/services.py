from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from app.database import get_supabase_admin_client
from app.dependencies import get_current_admin

router = APIRouter(prefix="/api/services", tags=["Services"])


class ServiceCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    prefix: str = Field(default="Q", min_length=1, max_length=5)
    description: str | None = Field(default=None, max_length=255)


@router.get("")
def list_services(organization_name: str | None = Query(default=None)):
    """Public endpoint: list available services (optionally filtered by organization)."""
    supabase = get_supabase_admin_client()
    query = supabase.table("services").select("*").eq("is_active", True)
    if organization_name:
        query = query.eq("organization_name", organization_name)
    result = query.order("created_at", desc=False).execute()
    return {"services": result.data or []}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_service(
    payload: ServiceCreateRequest,
    current_admin: dict = Depends(get_current_admin),
):
    """Admin-only: create a new service for the admin's organization."""
    supabase = get_supabase_admin_client()
    service_data = {
        "name": payload.name.strip(),
        "prefix": payload.prefix.strip().upper(),
        "description": payload.description,
        "organization_name": current_admin["organization_name"],
        "created_by": current_admin["id"],
        "is_active": True,
    }
    try:
        result = supabase.table("services").insert(service_data).execute()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not create service: {exc}",
        )
    return {"service": result.data[0]}


@router.delete("/{service_id}")
def delete_service(
    service_id: str,
    current_admin: dict = Depends(get_current_admin),
):
    """Admin-only: deactivate a service."""
    supabase = get_supabase_admin_client()
    result = (
        supabase.table("services")
        .update({"is_active": False})
        .eq("id", service_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found.",
        )
    return {"message": "Service deactivated successfully."}
