import os
import secrets
from datetime import datetime

from fastapi import APIRouter, Request, Response
from pydantic import BaseModel, Field

from api.session_cookie import (
    GOOGLE_NONCE_COOKIE_NAME,
    clear_google_nonce_cookie,
    clear_session_cookie,
    set_google_nonce_cookie,
    set_session_cookie,
)
from open_notebook.authentication.context import AuthPrincipal
from open_notebook.authentication.google import GoogleAuthService
from open_notebook.authentication.service import AuthResult, AuthService
from open_notebook.exceptions import (
    AuthenticationError,
    ConfigurationError,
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


class GoogleLoginRequest(BaseModel):
    credential: str = Field(min_length=1)
    current_password: str | None = Field(default=None, max_length=128)


class GoogleConfigResponse(BaseModel):
    enabled: bool
    client_id: str | None
    nonce: str | None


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
async def get_google_config(request: Request, response: Response):
    client_id = _google_client_id()
    if not client_id:
        clear_google_nonce_cookie(response, request)
        return GoogleConfigResponse(enabled=False, client_id=None, nonce=None)
    nonce = secrets.token_urlsafe(32)
    set_google_nonce_cookie(response, request, nonce)
    return GoogleConfigResponse(enabled=True, client_id=client_id, nonce=nonce)


@router.post("/google", response_model=SessionResponse)
async def google_login(
    payload: GoogleLoginRequest, request: Request, response: Response
):
    client_id = _google_client_id()
    if not client_id:
        raise ConfigurationError("Google sign-in is not configured")
    nonce = request.cookies.get(GOOGLE_NONCE_COOKIE_NAME)
    if not nonce:
        raise AuthenticationError("Google sign-in session has expired")
    result = await GoogleAuthService(client_id, auth_service).login(
        payload.credential,
        nonce,
        payload.current_password,
    )
    clear_google_nonce_cookie(response, request)
    set_session_cookie(response, request, result)
    return session_response(result)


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


def _google_client_id() -> str | None:
    auth_disabled = os.getenv("OPEN_NOTEBOOK_AUTH_DISABLED", "").lower() in {
        "1",
        "true",
        "yes",
    }
    client_id = os.getenv("OPEN_NOTEBOOK_GOOGLE_CLIENT_ID", "").strip()
    return client_id if client_id and not auth_disabled else None
