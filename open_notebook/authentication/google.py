import asyncio
import secrets
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Mapping, Optional

from google.auth import exceptions as google_exceptions
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2 import id_token

from open_notebook.authentication.service import AuthResult, AuthService
from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.exceptions import (
    AccountLinkConfirmationRequired,
    AuthenticationError,
    ExternalServiceError,
)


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


class GoogleAuthService:
    provider = "google"

    def __init__(
        self,
        client_id: str,
        auth_service: Optional[AuthService] = None,
        verifier: Optional[GoogleIdentityVerifier] = None,
    ) -> None:
        self.auth_service = auth_service or AuthService()
        self.verifier = verifier or GoogleIdentityVerifier(client_id)

    async def login(
        self,
        credential: str,
        nonce: str,
        current_password: Optional[str] = None,
    ) -> AuthResult:
        claims = await self.verifier.verify(credential, nonce)
        identity = await self._find_identity_by_subject(claims.subject)
        if identity:
            user = self._identity_user(identity)
            self._ensure_active(user)
            await self._record_login(identity, user, claims.email)
            return await self.auth_service.create_session(user)

        user = await self._find_user_by_email(claims.email)
        if user:
            self._ensure_active(user)
            await self._confirm_link(user, claims, current_password)
        else:
            user = await self._create_user(claims, current_password)

        linked_user = await self._link_identity(user, claims)
        self._ensure_active(linked_user)
        await self._record_user_login(linked_user)
        return await self.auth_service.create_session(linked_user)

    async def _confirm_link(
        self,
        user: dict[str, Any],
        claims: GoogleIdentityClaims,
        current_password: Optional[str],
    ) -> None:
        linked = await self._find_identity_by_user(str(user["id"]))
        if linked:
            if str(linked["subject"]) != claims.subject:
                raise AuthenticationError(
                    "This account is linked to another Google account"
                )
            return
        if claims.email_is_authoritative:
            return
        if not current_password:
            raise AccountLinkConfirmationRequired(
                "Confirm your local password to link this Google account"
            )
        if not self.auth_service.verify_password(user, current_password):
            raise AuthenticationError("Current password is incorrect")

    async def _create_user(
        self,
        claims: GoogleIdentityClaims,
        current_password: Optional[str],
    ) -> dict[str, Any]:
        is_first_user = await self.auth_service.get_user_count() == 0
        now = datetime.now(timezone.utc)
        try:
            created = await repo_query(
                "CREATE auth_user CONTENT $data",
                {
                    "data": {
                        "name": claims.name,
                        "email": claims.email,
                        "password_hash": None,
                        "role": "owner" if is_first_user else "member",
                        "active": True,
                        "created": now,
                        "updated": now,
                    }
                },
            )
        except RuntimeError:
            identity = await self._find_identity_by_subject(claims.subject)
            if identity:
                return self._identity_user(identity)
            existing = await self._find_user_by_email(claims.email)
            if existing:
                self._ensure_active(existing)
                await self._confirm_link(existing, claims, current_password)
                return existing
            raise
        if not created:
            raise AuthenticationError("Unable to create account")
        user = created[0]
        if is_first_user:
            await self.auth_service.adopt_legacy_data(str(user["id"]))
        return user

    async def _link_identity(
        self, user: dict[str, Any], claims: GoogleIdentityClaims
    ) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        try:
            await repo_query(
                "CREATE auth_identity CONTENT $data",
                {
                    "data": {
                        "user": ensure_record_id(str(user["id"])),
                        "provider": self.provider,
                        "subject": claims.subject,
                        "email": claims.email,
                        "created": now,
                        "updated": now,
                        "last_login_at": now,
                    }
                },
            )
            return user
        except RuntimeError:
            identity = await self._find_identity_by_subject(claims.subject)
            if identity:
                return self._identity_user(identity)
            linked = await self._find_identity_by_user(str(user["id"]))
            if linked and str(linked["subject"]) == claims.subject:
                return self._identity_user(linked)
            if linked:
                raise AuthenticationError(
                    "This account is linked to another Google account"
                )
            raise

    async def _find_identity_by_subject(
        self, subject: str
    ) -> Optional[dict[str, Any]]:
        identities = await repo_query(
            "SELECT * FROM auth_identity WHERE provider = $provider "
            "AND subject = $subject LIMIT 1 FETCH user",
            {"provider": self.provider, "subject": subject},
        )
        return identities[0] if identities else None

    async def _find_identity_by_user(
        self, user_id: str
    ) -> Optional[dict[str, Any]]:
        identities = await repo_query(
            "SELECT * FROM auth_identity WHERE provider = $provider "
            "AND user = $user_id LIMIT 1 FETCH user",
            {
                "provider": self.provider,
                "user_id": ensure_record_id(user_id),
            },
        )
        return identities[0] if identities else None

    async def _find_user_by_email(self, email: str) -> Optional[dict[str, Any]]:
        users = await repo_query(
            "SELECT * FROM auth_user WHERE email = $email LIMIT 1",
            {"email": email},
        )
        return users[0] if users else None

    def _identity_user(self, identity: dict[str, Any]) -> dict[str, Any]:
        user = identity.get("user")
        if isinstance(user, list):
            user = user[0] if user else None
        if not isinstance(user, dict):
            raise AuthenticationError("Linked account is unavailable")
        return user

    def _ensure_active(self, user: dict[str, Any]) -> None:
        if not user.get("active", False):
            raise AuthenticationError("Account is inactive")

    async def _record_login(
        self,
        identity: dict[str, Any],
        user: dict[str, Any],
        current_google_email: str,
    ) -> None:
        now = datetime.now(timezone.utc)
        await repo_query(
            "UPDATE $identity_id MERGE $data",
            {
                "identity_id": ensure_record_id(str(identity["id"])),
                "data": {
                    "email": current_google_email,
                    "updated": now,
                    "last_login_at": now,
                },
            },
        )
        await self._record_user_login(user, now)

    async def _record_user_login(
        self, user: dict[str, Any], now: Optional[datetime] = None
    ) -> None:
        timestamp = now or datetime.now(timezone.utc)
        await repo_query(
            "UPDATE $user_id SET last_login_at = $now, updated = $now",
            {
                "user_id": ensure_record_id(str(user["id"])),
                "now": timestamp,
            },
        )
