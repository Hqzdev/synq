import os
import secrets
from typing import Optional

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import JSONResponse, Response
from starlette.types import ASGIApp

from api.session_cookie import (
    SESSION_COOKIE_NAME,
    WEB_CLIENT_HEADER,
    WEB_CLIENT_HEADER_VALUE,
    clear_session_cookie,
)
from open_notebook.authentication.context import (
    AuthPrincipal,
    reset_auth_principal,
    set_auth_principal,
)
from open_notebook.authentication.service import AuthService
from open_notebook.utils.encryption import get_secret_from_env


class PasswordAuthMiddleware(BaseHTTPMiddleware):
    def __init__(
        self, app: ASGIApp, excluded_paths: Optional[list[str]] = None
    ) -> None:
        super().__init__(app)
        self.auth_disabled = os.getenv("OPEN_NOTEBOOK_AUTH_DISABLED", "").lower() in {
            "1",
            "true",
            "yes",
        }
        self.legacy_password = get_secret_from_env("OPEN_NOTEBOOK_PASSWORD")
        self.auth_service = AuthService()
        self.excluded_paths = set(
            excluded_paths
            or ["/", "/health", "/docs", "/openapi.json", "/redoc"]
        )

    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        if request.url.path in self.excluded_paths or request.method == "OPTIONS":
            return await call_next(request)

        if self.auth_disabled:
            return await self._call_with_principal(
                request,
                call_next,
                AuthPrincipal(
                    user_id=None,
                    email="test-admin@localhost",
                    name="Test administrator",
                    role="owner",
                    legacy_admin=True,
                ),
                "test-session",
            )

        credentials = self._get_bearer_token(request)
        authenticated_with_cookie = False
        if not credentials:
            credentials = request.cookies.get(SESSION_COOKIE_NAME)
            authenticated_with_cookie = bool(credentials)
        if not credentials:
            return self._unauthorized("Missing authentication credentials")

        if authenticated_with_cookie and not self._is_cookie_request_allowed(request):
            return JSONResponse(
                status_code=403,
                content={"detail": "Invalid browser request"},
            )

        principal = await self._authenticate(credentials)
        if not principal:
            return self._unauthorized(
                "Invalid or expired session",
                request if authenticated_with_cookie else None,
            )

        request.state.authenticated_with_cookie = authenticated_with_cookie

        return await self._call_with_principal(
            request, call_next, principal, credentials
        )

    async def _call_with_principal(
        self,
        request: Request,
        call_next: RequestResponseEndpoint,
        principal: AuthPrincipal,
        credentials: str,
    ) -> Response:
        request.state.principal = principal
        request.state.auth_token = credentials
        context_token = set_auth_principal(principal)
        try:
            return await call_next(request)
        finally:
            reset_auth_principal(context_token)

    async def _authenticate(self, credentials: str) -> Optional[AuthPrincipal]:
        if self.legacy_password and secrets.compare_digest(
            credentials.encode("utf-8"), self.legacy_password.encode("utf-8")
        ) and await self.auth_service.get_user_count() == 0:
            return AuthPrincipal(
                user_id=None,
                email="legacy-admin@localhost",
                name="Legacy administrator",
                role="owner",
                legacy_admin=True,
            )
        return await self.auth_service.authenticate_token(credentials)

    def _get_bearer_token(self, request: Request) -> Optional[str]:
        header = request.headers.get("Authorization")
        if not header:
            return None
        parts = header.split(" ", 1)
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return None
        token = parts[1].strip()
        return token or None

    def _is_cookie_request_allowed(self, request: Request) -> bool:
        if request.method in {"GET", "HEAD"}:
            return True
        if request.headers.get(WEB_CLIENT_HEADER) == WEB_CLIENT_HEADER_VALUE:
            return True
        return request.headers.get("sec-fetch-site") in {"same-origin", "same-site"}

    def _unauthorized(
        self, detail: str, request: Optional[Request] = None
    ) -> JSONResponse:
        response = JSONResponse(
            status_code=401,
            content={"detail": detail},
            headers={"WWW-Authenticate": "Bearer"},
        )
        if request:
            clear_session_cookie(response, request)
        return response
