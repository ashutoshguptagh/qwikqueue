from datetime import date
from fastapi import APIRouter, Depends
from app.database import get_supabase_admin_client
from app.dependencies import get_current_admin

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_dashboard_stats(current_admin: dict = Depends(get_current_admin)):
    """Admin-only: return today's shared queue statistics across all admins."""
    supabase = get_supabase_admin_client()
    today_str = date.today().isoformat()
    org_name = current_admin["organization_name"]

    result = (
        supabase.table("queue_tokens")
        .select("id, token_number, customer_name, service_name, status")
        .eq("token_date", today_str)
        .execute()
    )
    tokens = result.data or []

    waiting = [t for t in tokens if t["status"] == "waiting"]
    serving = [t for t in tokens if t["status"] == "serving"]
    completed = [t for t in tokens if t["status"] == "completed"]

    return {
        "date": today_str,
        "organization_name": org_name,
        "total_tokens_today": len(tokens),
        "waiting_tokens": len(waiting),
        "currently_serving": serving[0] if serving else None,
        "completed_tokens": len(completed),
    }
