from datetime import datetime, timezone
from typing import Any, Optional, Protocol

from open_notebook.authentication.service import AuthResult, AuthService
from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.exceptions import (
    AccountLinkConfirmationRequired,
    AuthenticationError,
)


class ExternalIdentityClaims(Protocol):
    subject: str
    email: str
    name: str

    @property
    def email_is_authoritative(self) -> bool: ...


class ExternalIdentityLoginService:
    def __init__(
        self,
        provider: str,
        auth_service: Optional[AuthService] = None,
    ) -> None:
        self.provider = provider
        self.auth_service = auth_service or AuthService()

    async def login(
        self,
        claims: ExternalIdentityClaims,
        current_password: Optional[str] = None,
    ) -> AuthResult:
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
        claims: ExternalIdentityClaims,
        current_password: Optional[str],
    ) -> None:
        linked = await self._find_identity_by_user(str(user["id"]))
        if linked:
            if str(linked["subject"]) != claims.subject:
                raise AuthenticationError(
                    f"This account is linked to another {self.provider.title()} account"
                )
            return
        if claims.email_is_authoritative:
            return
        if not current_password:
            raise AccountLinkConfirmationRequired(
                "Confirm your local password to link this account"
            )
        if not self.auth_service.verify_password(user, current_password):
            raise AuthenticationError("Current password is incorrect")

    async def _create_user(
        self,
        claims: ExternalIdentityClaims,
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
        self, user: dict[str, Any], claims: ExternalIdentityClaims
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
                    f"This account is linked to another {self.provider.title()} account"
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
        email: str,
    ) -> None:
        now = datetime.now(timezone.utc)
        await repo_query(
            "UPDATE $identity_id MERGE $data",
            {
                "identity_id": ensure_record_id(str(identity["id"])),
                "data": {
                    "email": email,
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
