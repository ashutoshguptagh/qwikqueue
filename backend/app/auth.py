from functools import lru_cache
from typing import Any
import jwt
from jwt import PyJWKClient
from fastapi import HTTPException, status
from app.config import get_settings


@lru_cache
def _get_jwk_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url)


def verify_supabase_token(token: str) -> dict[str, Any]:
    """Verify a Supabase JWT access token using JWKS (RS256/ES256) or JWT secret (HS256)."""
    settings = get_settings()

    try:
        header = jwt.get_unverified_header(token)
        alg = header.get("alg", "")

        if alg.startswith("HS") and settings.supabase_jwt_secret:
            payload = jwt.decode(
                token,
                settings.supabase_jwt_secret,
                algorithms=[alg],
                audience="authenticated",
            )
            return payload

        jwks_url = settings.resolved_jwks_url
        if not jwks_url:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="JWT verification is not configured (missing SUPABASE_URL or SUPABASE_JWKS_URL).",
            )

        jwk_client = _get_jwk_client(jwks_url)
        signing_key = jwk_client.get_signing_key_from_jwt(token)
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256", "ES256"],
            audience="authenticated",
        )
        return payload

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Access token has expired.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except jwt.InvalidTokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid access token: {exc}",
            headers={"WWW-Authenticate": "Bearer"},
        )
