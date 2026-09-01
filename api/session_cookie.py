from datetime import datetime, timezone

from fastapi import Request, Response

from open_notebook.authentication.service import AuthResult

SESSION_COOKIE_NAME = "open_notebook_session"
GOOGLE_NONCE_COOKIE_NAME = "open_notebook_google_nonce"
GOOGLE_NONCE_MAX_AGE = 600
WEB_CLIENT_HEADER = "X-Open-Notebook-Client"
WEB_CLIENT_HEADER_VALUE = "web"


def set_session_cookie(
    response: Response, request: Request, result: AuthResult
) -> None:
    max_age = max(
        0,
        int((result.expires_at - datetime.now(timezone.utc)).total_seconds()),
    )
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=result.token,
        max_age=max_age,
        expires=result.expires_at,
        path="/",
        secure=_is_secure_request(request),
        httponly=True,
        samesite="lax",
    )


def clear_session_cookie(response: Response, request: Request) -> None:
    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        path="/",
        secure=_is_secure_request(request),
        httponly=True,
        samesite="lax",
    )


def set_google_nonce_cookie(
    response: Response, request: Request, nonce: str
) -> None:
    response.set_cookie(
        key=GOOGLE_NONCE_COOKIE_NAME,
        value=nonce,
        max_age=GOOGLE_NONCE_MAX_AGE,
        path="/api/auth/google",
        secure=_is_secure_request(request),
        httponly=True,
        samesite="lax",
    )


def clear_google_nonce_cookie(response: Response, request: Request) -> None:
    response.delete_cookie(
        key=GOOGLE_NONCE_COOKIE_NAME,
        path="/api/auth/google",
        secure=_is_secure_request(request),
        httponly=True,
        samesite="lax",
    )


def _is_secure_request(request: Request) -> bool:
    forwarded_protocol = request.headers.get("x-forwarded-proto", "")
    protocol = forwarded_protocol.split(",", 1)[0].strip().lower()
    return protocol == "https" or request.url.scheme == "https"
