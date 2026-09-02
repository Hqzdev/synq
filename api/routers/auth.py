import base64
import hashlib
import json
import os
import secrets
from datetime import datetime
from urllib.parse import urlencode, urlsplit, urlunsplit

from fastapi import APIRouter, Request, Response
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, Field

from api.session_cookie import (
    GITHUB_OAUTH_COOKIE_NAME,
    GOOGLE_OAUTH_COOKIE_NAME,
    clear_github_oauth_cookie,
    clear_google_oauth_cookie,
    clear_session_cookie,
    set_github_oauth_cookie,
    set_google_oauth_cookie,
    set_session_cookie,
)
from open_notebook.authentication.context import AuthPrincipal
from open_notebook.authentication.github import GitHubAuthService
from open_notebook.authentication.google import GoogleAuthService, GoogleOAuthClient
from open_notebook.authentication.service import AuthResult, AuthService
from open_notebook.exceptions import (
    AuthenticationError,
    ConfigurationError,
    ExternalServiceError,
    InvalidInputError,
)

router = APIRouter(prefix="/auth", tags=["auth"])
auth_service = AuthService()


class RegistrationRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=10, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)


class ProfileUpdateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=3, max_length=254)
    current_password: str | None = Field(default=None, max_length=128)


class PasswordUpdateRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=10, max_length=128)


class PasswordInitializeRequest(BaseModel):
    new_password: str = Field(min_length=10, max_length=128)


class GoogleConfigResponse(BaseModel):
    enabled: bool


class GitHubConfigResponse(BaseModel):
    enabled: bool


class UserResponse(BaseModel):
    id: str | None
    name: str
    email: str
    role: str
    has_password: bool


class SessionResponse(BaseModel):
    token: str
    token_type: str
    expires_at: datetime
    user: UserResponse


def user_response(principal: AuthPrincipal) -> UserResponse:
    return UserResponse(
        id=principal.user_id,
        name=principal.name,
        email=principal.email,
        role=principal.role,
        has_password=principal.has_password,
    )


def session_response(result: AuthResult) -> SessionResponse:
    return SessionResponse(
        token=result.token,
        token_type="bearer",
        expires_at=result.expires_at,
        user=user_response(result.principal),
    )


@router.get("/status")
async def get_auth_status():
    return await auth_service.get_status()


@router.post("/register", response_model=SessionResponse, status_code=201)
async def register(payload: RegistrationRequest, request: Request, response: Response):
    result = await auth_service.register(payload.name, payload.email, payload.password)
    set_session_cookie(response, request, result)
    return session_response(result)


@router.post("/login", response_model=SessionResponse)
async def login(payload: LoginRequest, request: Request, response: Response):
    result = await auth_service.login(payload.email, payload.password)
    set_session_cookie(response, request, result)
    return session_response(result)


@router.get("/google/config", response_model=GoogleConfigResponse)
async def get_google_config():
    return GoogleConfigResponse(enabled=_google_credentials() is not None)


@router.get("/google/start")
async def start_google_login(request: Request):
    credentials = _google_credentials()
    if not credentials:
        raise ConfigurationError("Google sign-in is not configured")
    state = secrets.token_urlsafe(32)
    code_verifier = secrets.token_urlsafe(64)
    nonce = secrets.token_urlsafe(32)
    redirect_uri = _google_redirect_uri(request)
    oauth_state = _encode_google_oauth_state(
        {
            "state": state,
            "code_verifier": code_verifier,
            "nonce": nonce,
            "redirect_uri": redirect_uri,
        }
    )
    code_challenge = base64.urlsafe_b64encode(
        hashlib.sha256(code_verifier.encode()).digest()
    ).rstrip(b"=").decode()
    query = urlencode(
        {
            "client_id": credentials[0],
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "scope": "openid email profile",
            "state": state,
            "nonce": nonce,
            "code_challenge": code_challenge,
            "code_challenge_method": "S256",
            "prompt": "select_account",
        }
    )
    response = RedirectResponse(
        f"https://accounts.google.com/o/oauth2/v2/auth?{query}",
        status_code=302,
    )
    set_google_oauth_cookie(response, request, oauth_state)
    return response


@router.get("/google/callback")
async def google_callback(
    request: Request,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
):
    oauth_state = _decode_google_oauth_state(
        request.cookies.get(GOOGLE_OAUTH_COOKIE_NAME)
    )
    redirect_uri = (
        str(oauth_state.get("redirect_uri"))
        if oauth_state and oauth_state.get("redirect_uri")
        else _google_redirect_uri(request)
    )
    response = _google_login_redirect(redirect_uri, error is not None)
    clear_google_oauth_cookie(response, request)
    if error or not oauth_state or not code or not state:
        return response
    expected_state = str(oauth_state.get("state") or "")
    nonce = str(oauth_state.get("nonce") or "")
    code_verifier = str(oauth_state.get("code_verifier") or "")
    if (
        not expected_state
        or not nonce
        or not code_verifier
        or not secrets.compare_digest(state, expected_state)
    ):
        failed_response = _google_login_redirect(redirect_uri, True)
        clear_google_oauth_cookie(failed_response, request)
        return failed_response
    credentials = _google_credentials()
    if not credentials:
        failed_response = _google_login_redirect(redirect_uri, True)
        clear_google_oauth_cookie(failed_response, request)
        return failed_response
    try:
        credential = await GoogleOAuthClient(
            credentials[0],
            credentials[1],
        ).exchange_code(code, redirect_uri, code_verifier)
        result = await GoogleAuthService(
            credentials[0],
            auth_service,
        ).login(credential, nonce)
    except (AuthenticationError, ExternalServiceError):
        failed_response = _google_login_redirect(redirect_uri, True)
        clear_google_oauth_cookie(failed_response, request)
        return failed_response
    success_response = _google_login_redirect(redirect_uri, False)
    clear_google_oauth_cookie(success_response, request)
    set_session_cookie(success_response, request, result)
    return success_response


@router.get("/github/config", response_model=GitHubConfigResponse)
async def get_github_config():
    return GitHubConfigResponse(enabled=_github_credentials() is not None)


@router.get("/github/start")
async def start_github_login(request: Request):
    credentials = _github_credentials()
    if not credentials:
        raise ConfigurationError("GitHub sign-in is not configured")
    state = secrets.token_urlsafe(32)
    code_verifier = secrets.token_urlsafe(64)
    redirect_uri = _github_redirect_uri(request)
    oauth_state = _encode_github_oauth_state(
        {
            "state": state,
            "code_verifier": code_verifier,
            "redirect_uri": redirect_uri,
        }
    )
    code_challenge = base64.urlsafe_b64encode(
        hashlib.sha256(code_verifier.encode()).digest()
    ).rstrip(b"=").decode()
    query = urlencode(
        {
            "client_id": credentials[0],
            "redirect_uri": redirect_uri,
            "state": state,
            "scope": "user:email",
            "code_challenge": code_challenge,
            "code_challenge_method": "S256",
        }
    )
    response = RedirectResponse(
        f"https://github.com/login/oauth/authorize?{query}",
        status_code=302,
    )
    set_github_oauth_cookie(response, request, oauth_state)
    return response


@router.get("/github/callback")
async def github_callback(
    request: Request,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
):
    oauth_state = _decode_github_oauth_state(
        request.cookies.get(GITHUB_OAUTH_COOKIE_NAME)
    )
    redirect_uri = (
        str(oauth_state.get("redirect_uri"))
        if oauth_state and oauth_state.get("redirect_uri")
        else _github_redirect_uri(request)
    )
    response = _github_login_redirect(redirect_uri, error is not None)
    clear_github_oauth_cookie(response, request)
    if error or not oauth_state or not code or not state:
        return response
    expected_state = str(oauth_state.get("state") or "")
    code_verifier = str(oauth_state.get("code_verifier") or "")
    if (
        not expected_state
        or not code_verifier
        or not secrets.compare_digest(state, expected_state)
    ):
        failed_response = _github_login_redirect(redirect_uri, True)
        clear_github_oauth_cookie(failed_response, request)
        return failed_response
    credentials = _github_credentials()
    if not credentials:
        failed_response = _github_login_redirect(redirect_uri, True)
        clear_github_oauth_cookie(failed_response, request)
        return failed_response
    try:
        result = await GitHubAuthService(
            credentials[0],
            credentials[1],
            auth_service,
        ).login(code, redirect_uri, code_verifier)
    except (AuthenticationError, ExternalServiceError):
        failed_response = _github_login_redirect(redirect_uri, True)
        clear_github_oauth_cookie(failed_response, request)
        return failed_response
    success_response = _github_login_redirect(redirect_uri, False)
    clear_github_oauth_cookie(success_response, request)
    set_session_cookie(success_response, request, result)
    return success_response


@router.get("/me", response_model=UserResponse)
async def get_current_user(request: Request):
    return user_response(request.state.principal)


@router.patch("/profile", response_model=UserResponse)
async def update_profile(payload: ProfileUpdateRequest, request: Request):
    principal: AuthPrincipal = request.state.principal
    if principal.legacy_admin or not principal.user_id:
        raise InvalidInputError("Profile editing is unavailable")
    updated = await auth_service.update_profile(
        principal.user_id,
        payload.name,
        payload.email,
        payload.current_password,
    )
    return user_response(updated)


@router.post("/password", status_code=204)
async def update_password(payload: PasswordUpdateRequest, request: Request):
    principal: AuthPrincipal = request.state.principal
    if principal.legacy_admin or not principal.user_id:
        raise InvalidInputError("Profile editing is unavailable")
    await auth_service.change_password(
        principal.user_id,
        payload.current_password,
        payload.new_password,
        request.state.auth_token,
    )


@router.post("/password/initialize", response_model=UserResponse)
async def initialize_password(payload: PasswordInitializeRequest, request: Request):
    principal: AuthPrincipal = request.state.principal
    if principal.legacy_admin or not principal.user_id:
        raise InvalidInputError("Profile editing is unavailable")
    updated = await auth_service.initialize_password(
        principal.user_id,
        payload.new_password,
        request.state.auth_token,
    )
    return user_response(updated)


@router.post("/logout", status_code=204)
async def logout(request: Request, response: Response):
    principal: AuthPrincipal = request.state.principal
    if not principal.legacy_admin:
        await auth_service.logout(request.state.auth_token)
    clear_session_cookie(response, request)


def _google_credentials() -> tuple[str, str] | None:
    auth_disabled = os.getenv("OPEN_NOTEBOOK_AUTH_DISABLED", "").lower() in {
        "1",
        "true",
        "yes",
    }
    client_id = os.getenv("OPEN_NOTEBOOK_GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("OPEN_NOTEBOOK_GOOGLE_CLIENT_SECRET", "").strip()
    if auth_disabled or not client_id or not client_secret:
        return None
    return client_id, client_secret


def _google_redirect_uri(request: Request) -> str:
    return f"{_request_origin(request)}/api/auth/google/callback"


def _encode_google_oauth_state(oauth_state: dict[str, str]) -> str:
    return _encode_oauth_state(oauth_state)


def _decode_google_oauth_state(value: str | None) -> dict[str, str] | None:
    return _decode_oauth_state(
        value,
        {"state", "code_verifier", "nonce", "redirect_uri"},
    )


def _google_login_redirect(redirect_uri: str, has_error: bool) -> RedirectResponse:
    return _oauth_login_redirect(redirect_uri, has_error, "google")


def _github_credentials() -> tuple[str, str] | None:
    auth_disabled = os.getenv("OPEN_NOTEBOOK_AUTH_DISABLED", "").lower() in {
        "1",
        "true",
        "yes",
    }
    client_id = os.getenv("OPEN_NOTEBOOK_GITHUB_CLIENT_ID", "").strip()
    client_secret = os.getenv("OPEN_NOTEBOOK_GITHUB_CLIENT_SECRET", "").strip()
    if auth_disabled or not client_id or not client_secret:
        return None
    return client_id, client_secret


def _github_redirect_uri(request: Request) -> str:
    return f"{_request_origin(request)}/api/auth/github/callback"


def _request_origin(request: Request) -> str:
    forwarded_protocol = request.headers.get("x-forwarded-proto", "")
    scheme = forwarded_protocol.split(",", 1)[0].strip().lower()
    if scheme not in {"http", "https"}:
        scheme = request.url.scheme
    forwarded_host = request.headers.get("x-forwarded-host", "")
    host = forwarded_host.split(",", 1)[0].strip() or request.headers.get(
        "host",
        "",
    )
    if not host:
        host = request.url.netloc
    return f"{scheme}://{host}"


def _encode_github_oauth_state(oauth_state: dict[str, str]) -> str:
    return _encode_oauth_state(oauth_state)


def _encode_oauth_state(oauth_state: dict[str, str]) -> str:
    payload = json.dumps(oauth_state, separators=(",", ":")).encode()
    return base64.urlsafe_b64encode(payload).rstrip(b"=").decode()


def _decode_github_oauth_state(value: str | None) -> dict[str, str] | None:
    return _decode_oauth_state(value, {"state", "code_verifier", "redirect_uri"})


def _decode_oauth_state(
    value: str | None,
    allowed_keys: set[str],
) -> dict[str, str] | None:
    if not value:
        return None
    try:
        padded = value + "=" * (-len(value) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded).decode())
    except (UnicodeDecodeError, ValueError):
        return None
    if not isinstance(payload, dict):
        return None
    return {
        key: item
        for key, item in payload.items()
        if key in allowed_keys
        and isinstance(item, str)
    }


def _github_login_redirect(redirect_uri: str, has_error: bool) -> RedirectResponse:
    return _oauth_login_redirect(redirect_uri, has_error, "github")


def _oauth_login_redirect(
    redirect_uri: str,
    has_error: bool,
    provider: str,
) -> RedirectResponse:
    parsed = urlsplit(redirect_uri)
    login_url = urlunsplit((parsed.scheme, parsed.netloc, "/login", "", ""))
    if has_error:
        login_url = f"{login_url}?auth_error={provider}"
    return RedirectResponse(login_url, status_code=302)
