from datetime import date
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from app.database import get_supabase_admin_client
from app.dependencies import get_current_admin

router = APIRouter(prefix="/api/tokens", tags=["Queue Tokens"])


class TokenCreateRequest(BaseModel):
    customer_name: str = Field(..., min_length=1, max_length=100)
    service_id: str = Field(..., min_length=1)


class TokenStatusUpdateRequest(BaseModel):
    status: Literal["completed", "skipped"]


def _generate_next_token_number(supabase, organization_name: str, prefix: str, today_str: str) -> str:
    """Compute the next sequential token number for an organization on a given date."""
    existing = (
        supabase.table("queue_tokens")
        .select("token_number")
        .eq("organization_name", organization_name)
        .eq("token_date", today_str)
        .execute()
    )
    count = len(existing.data or []) + 1
    return f"{prefix}-{count:03d}"


@router.post("", status_code=status.HTTP_201_CREATED)
def generate_token(payload: TokenCreateRequest):
    """Public endpoint: generate a new queue token for a customer without requiring an account."""
    supabase = get_supabase_admin_client()

    service_res = (
        supabase.table("services")
        .select("*")
        .eq("id", payload.service_id)
        .eq("is_active", True)
        .limit(1)
        .execute()
    )
    if not service_res.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active service not found.",
        )

    service = service_res.data[0]
    org_name = service["organization_name"]
    prefix = service.get("prefix", "Q")
    today_str = date.today().isoformat()

    token_number = _generate_next_token_number(supabase, org_name, prefix, today_str)

    token_data = {
        "customer_name": payload.customer_name.strip(),
        "service_id": service["id"],
        "service_name": service["name"],
        "organization_name": org_name,
        "token_number": token_number,
        "token_date": today_str,
        "status": "waiting",
    }

    try:
        result = supabase.table("queue_tokens").insert(token_data).execute()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Could not generate unique token: {exc}",
        )

    return {"token": result.data[0]}


@router.get("/waiting")
def get_waiting_tokens(current_admin: dict = Depends(get_current_admin)):
    """Admin-only: fetch all waiting tokens for today."""
    supabase = get_supabase_admin_client()
    today_str = date.today().isoformat()
    result = (
        supabase.table("queue_tokens")
        .select("*")
        .eq("token_date", today_str)
        .eq("status", "waiting")
        .order("created_at", desc=False)
        .execute()
    )
    return {"waiting_tokens": result.data or []}


@router.post("/next")
def call_next_token(current_admin: dict = Depends(get_current_admin)):
    """Admin-only: call the next waiting token and mark it as serving."""
    supabase = get_supabase_admin_client()
    today_str = date.today().isoformat()

    next_res = (
        supabase.table("queue_tokens")
        .select("*")
        .eq("token_date", today_str)
        .eq("status", "waiting")
        .order("created_at", desc=False)
        .limit(1)
        .execute()
    )
    if not next_res.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No waiting tokens in the queue.",
        )

    next_token = next_res.data[0]
    updated = (
        supabase.table("queue_tokens")
        .update({"status": "serving"})
        .eq("id", next_token["id"])
        .execute()
    )
    return {"serving_token": updated.data[0]}


@router.patch("/{token_id}/status")
def update_token_status(
    token_id: str,
    payload: TokenStatusUpdateRequest,
    current_admin: dict = Depends(get_current_admin),
):
    """Admin-only: mark a token as completed or skipped."""
    supabase = get_supabase_admin_client()
    result = (
        supabase.table("queue_tokens")
        .update({"status": payload.status})
        .eq("id", token_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Token not found.",
        )
    return {"token": result.data[0]}


@router.get("/serving")
def get_serving_tokens(
    organization_name: str | None = Query(default=None),
):
    """Public endpoint: fetch currently serving token(s) for today."""
    supabase = get_supabase_admin_client()
    today_str = date.today().isoformat()
    query = (
        supabase.table("queue_tokens")
        .select("id, token_number, customer_name, service_id, service_name, organization_name, status, token_date, created_at")
        .eq("token_date", today_str)
        .eq("status", "serving")
        .order("created_at", desc=False)
    )
    if organization_name:
        query = query.eq("organization_name", organization_name)

    result = query.execute()
    serving = result.data or []
    return {
        "currently_serving": serving[0] if serving else None,
        "serving_tokens": serving,
    }


@router.get("/status/{token_number}")
def check_token_status(
    token_number: str,
    organization_name: str | None = Query(default=None),
):
    """Public endpoint: allow a customer to check their token status for today."""
    supabase = get_supabase_admin_client()
    today_str = date.today().isoformat()
    query = (
        supabase.table("queue_tokens")
        .select("token_number, customer_name, service_name, organization_name, status, token_date, created_at")
        .eq("token_number", token_number.strip().upper())
        .eq("token_date", today_str)
    )
    if organization_name:
        query = query.eq("organization_name", organization_name)

    result = query.limit(1).execute()
    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Token not found for today.",
        )
    return {"token": result.data[0]}
