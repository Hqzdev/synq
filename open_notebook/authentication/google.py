import asyncio
import secrets
import time
from dataclasses import dataclass
from typing import Any, Mapping, Optional

import httpx
from google.auth import exceptions as google_exceptions
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2 import id_token
from loguru import logger

from open_notebook.authentication.identity import ExternalIdentityLoginService
from open_notebook.authentication.service import AuthResult, AuthService
from open_notebook.exceptions import AuthenticationError, ExternalServiceError


@dataclass(frozen=True)
class GoogleIdentityClaims:
    subject: str
    email: str
    name: str
    hosted_domain: Optional[str]

    @property
    def email_is_authoritative(self) -> bool:
        return self.email.endswith("@gmail.com") or bool(self.hosted_domain)


class GoogleIdentityVerifier:
    valid_issuers = {"accounts.google.com", "https://accounts.google.com"}

    def __init__(self, client_id: str) -> None:
        self.client_id = client_id

    async def verify(self, credential: str, expected_nonce: str) -> GoogleIdentityClaims:
        try:
            payload = await asyncio.to_thread(
                id_token.verify_oauth2_token,
                credential,
                GoogleRequest(),
                self.client_id,
            )
        except ValueError as error:
            raise AuthenticationError("Invalid Google credential") from error
        except google_exceptions.GoogleAuthError as error:
            raise ExternalServiceError("Google identity service is unavailable") from error

        self._validate_payload(payload, expected_nonce)
        email = str(payload["email"]).strip().lower()
        name = " ".join(str(payload.get("name") or "").strip().split())
        if len(name) < 2:
            name = self._fallback_name(email)
        return GoogleIdentityClaims(
            subject=str(payload["sub"]),
            email=email,
            name=name[:80],
            hosted_domain=str(payload["hd"]) if payload.get("hd") else None,
        )

    def _validate_payload(
        self, payload: Mapping[str, Any], expected_nonce: str
    ) -> None:
        if payload.get("iss") not in self.valid_issuers:
            raise AuthenticationError("Invalid Google credential")
        if payload.get("aud") != self.client_id:
            raise AuthenticationError("Invalid Google credential")
        if payload.get("email_verified") is not True:
            raise AuthenticationError("Google email is not verified")
        if not payload.get("sub") or not payload.get("email"):
            raise AuthenticationError("Google account information is incomplete")
        try:
            expired = int(payload.get("exp", 0)) <= int(time.time())
        except (TypeError, ValueError):
            expired = True
        if expired:
            raise AuthenticationError("Google credential has expired")
        actual_nonce = str(payload.get("nonce") or "")
        if not actual_nonce or not secrets.compare_digest(actual_nonce, expected_nonce):
            raise AuthenticationError("Invalid Google sign-in nonce")

    def _fallback_name(self, email: str) -> str:
        local_part = email.split("@", 1)[0].replace(".", " ").strip()
        return local_part[:80] if len(local_part) >= 2 else "Google user"


class GoogleOAuthClient:
    def __init__(self, client_id: str, client_secret: str) -> None:
        self.client_id = client_id
        self.client_secret = client_secret

    async def exchange_code(
        self,
        code: str,
        redirect_uri: str,
        code_verifier: str,
    ) -> str:
        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                response = await client.post(
                    "https://oauth2.googleapis.com/token",
                    data={
                        "client_id": self.client_id,
                        "client_secret": self.client_secret,
                        "code": code,
                        "code_verifier": code_verifier,
                        "grant_type": "authorization_code",
                        "redirect_uri": redirect_uri,
                    },
                )
                response.raise_for_status()
            except httpx.HTTPStatusError as error:
                logger.warning(
                    "Google OAuth token exchange failed with status {}",
                    error.response.status_code,
                )
                raise AuthenticationError(
                    "Google authorization was not accepted"
                ) from error
            except httpx.HTTPError as error:
                raise ExternalServiceError(
                    "Google identity service is unavailable"
                ) from error
        try:
            payload = response.json()
        except ValueError as error:
            raise ExternalServiceError(
                "Google identity service returned an invalid response"
            ) from error
        credential = str(payload.get("id_token") or "").strip()
        if not credential:
            raise AuthenticationError("Google authorization was not accepted")
        return credential


class GoogleAuthService:
    provider = "google"

    def __init__(
        self,
        client_id: str,
        auth_service: Optional[AuthService] = None,
        verifier: Optional[GoogleIdentityVerifier] = None,
    ) -> None:
        self.identity_login = ExternalIdentityLoginService(
            self.provider,
            auth_service,
        )
        self.verifier = verifier or GoogleIdentityVerifier(client_id)

    async def login(
        self,
        credential: str,
        nonce: str,
        current_password: Optional[str] = None,
    ) -> AuthResult:
        claims = await self.verifier.verify(credential, nonce)
        return await self.identity_login.login(claims, current_password)
