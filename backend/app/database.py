from supabase import Client, create_client
from app.config import get_settings


def get_supabase_client() -> Client:
    """Return a Supabase client using the public anon key (safe for auth operations)."""
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise RuntimeError("SUPABASE_URL and SUPABASE_ANON_KEY must be set in environment.")
    return create_client(settings.supabase_url, settings.supabase_anon_key)


def get_supabase_admin_client() -> Client:
    """Return a Supabase client using the service role key (server-side DB operations only)."""
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError(
            "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment."
        )
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
