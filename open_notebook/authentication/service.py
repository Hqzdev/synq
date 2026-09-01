import base64
import binascii
import hashlib
import os
import re
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from open_notebook.authentication.context import AuthPrincipal
from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.exceptions import (
    AuthenticationError,
    ConflictError,
    InvalidInputError,
)


class PasswordHasher:
    algorithm = "scrypt"
    block_size = 8
    cost = 32768
    parallelization = 1
    salt_size = 16
    key_size = 32

    def hash(self, password: str) -> str:
        salt = secrets.token_bytes(self.salt_size)
        derived = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=self.cost,
            r=self.block_size,
            p=self.parallelization,
            dklen=self.key_size,
            maxmem=64 * 1024 * 1024,
        )
        encoded_salt = base64.urlsafe_b64encode(salt).decode("ascii")
        encoded_key = base64.urlsafe_b64encode(derived).decode("ascii")
        return (
            f"{self.algorithm}${self.cost}${self.block_size}"
            f"${self.parallelization}${encoded_salt}${encoded_key}"
        )

    def verify(self, password: str, encoded: str) -> bool:
        try:
            algorithm, cost, block_size, parallelization, salt, expected = (
                encoded.split("$", 5)
            )
            if algorithm != self.algorithm:
                return False
            decoded_salt = base64.urlsafe_b64decode(salt.encode("ascii"))
            decoded_expected = base64.urlsafe_b64decode(expected.encode("ascii"))
            actual = hashlib.scrypt(
                password.encode("utf-8"),
                salt=decoded_salt,
                n=int(cost),
                r=int(block_size),
                p=int(parallelization),
                dklen=len(decoded_expected),
                maxmem=64 * 1024 * 1024,
            )
            return secrets.compare_digest(actual, decoded_expected)
        except (binascii.Error, OverflowError, ValueError, TypeError):
            return False


@dataclass(frozen=True)
class AuthResult:
    token: str
    principal: AuthPrincipal
    expires_at: datetime


class AuthService:
    session_lifetime = timedelta(days=30)
    owned_tables = (
        "notebook",
        "source",
        "source_embedding",
        "source_insight",
        "note",
        "chat_session",
        "transformation",
        "credential",
        "model",
        "episode_profile",
        "speaker_profile",
        "episode",
        "reference",
        "artifact",
        "refers_to",
    )
    default_model_fields = (
        "default_chat_model",
        "default_transformation_model",
        "large_context_model",
        "default_text_to_speech_model",
        "default_speech_to_text_model",
        "default_embedding_model",
        "default_tools_model",
    )
    content_setting_fields = (
        "default_content_processing_engine_doc",
        "default_content_processing_engine_url",
        "default_embedding_option",
        "auto_delete_files",
        "docling_ocr",
        "docling_formulas",
        "docling_vision",
        "youtube_preferred_languages",
    )

    def __init__(self, password_hasher: Optional[PasswordHasher] = None) -> None:
        self.password_hasher = password_hasher or PasswordHasher()

    async def get_status(self) -> dict[str, Any]:
        count = await self.get_user_count()
        auth_enabled = os.getenv("OPEN_NOTEBOOK_AUTH_DISABLED", "").lower() not in {
            "1",
            "true",
            "yes",
        }
        return {
            "auth_enabled": auth_enabled,
            "registration_enabled": auth_enabled,
            "registration_required": auth_enabled and count == 0,
            "user_count": count,
        }

    async def get_user_count(self) -> int:
        result = await repo_query("SELECT count() AS count FROM auth_user GROUP ALL")
        return int(result[0]["count"]) if result else 0

    async def register(self, name: str, email: str, password: str) -> AuthResult:
        normalized_name = self._validate_name(name)
        normalized_email = self._normalize_email(email)
        self._validate_password(password)
        existing = await repo_query(
            "SELECT id FROM auth_user WHERE email = $email LIMIT 1",
            {"email": normalized_email},
        )
        if existing:
            raise ConflictError("An account with this email already exists")

        is_first_user = await self.get_user_count() == 0
        now = datetime.now(timezone.utc)
        try:
            created = await repo_query(
                "CREATE auth_user CONTENT $data",
                {
                    "data": {
                        "name": normalized_name,
                        "email": normalized_email,
                        "password_hash": self.password_hasher.hash(password),
                        "role": "owner" if is_first_user else "member",
                        "active": True,
                        "created": now,
                        "updated": now,
                    }
                },
            )
        except RuntimeError:
            duplicate = await repo_query(
                "SELECT id FROM auth_user WHERE email = $email LIMIT 1",
                {"email": normalized_email},
            )
            if duplicate:
                raise ConflictError("An account with this email already exists")
            raise
        if not created:
            raise AuthenticationError("Unable to create account")
        user = created[0]
        if is_first_user:
            await self.adopt_legacy_data(str(user["id"]))
        return await self.create_session(user)

    async def login(self, email: str, password: str) -> AuthResult:
        normalized_email = self._normalize_email(email)
        users = await repo_query(
            "SELECT * FROM auth_user WHERE email = $email LIMIT 1",
            {"email": normalized_email},
        )
        if not users or not users[0].get("active", False):
            raise AuthenticationError("Invalid email or password")
        user = users[0]
        password_hash = user.get("password_hash")
        if not password_hash or not self.password_hasher.verify(
            password, str(password_hash)
        ):
            raise AuthenticationError("Invalid email or password")
        now = datetime.now(timezone.utc)
        await repo_query(
            "UPDATE $user_id SET last_login_at = $now, updated = $now",
            {"user_id": ensure_record_id(str(user["id"])), "now": now},
        )
        return await self.create_session(user)

    async def authenticate_token(self, token: str) -> Optional[AuthPrincipal]:
        token_hash = self._token_hash(token)
        sessions = await repo_query(
            "SELECT * FROM auth_session "
            "WHERE token_hash = $token_hash AND revoked_at = NONE "
            "AND expires_at > time::now() LIMIT 1 FETCH user",
            {"token_hash": token_hash},
        )
        if not sessions:
            return None
        session = sessions[0]
        user = session.get("user")
        if isinstance(user, list):
            user = user[0] if user else None
        if not isinstance(user, dict) or not user.get("active", False):
            return None
        await repo_query(
            "UPDATE $session_id SET last_seen_at = time::now()",
            {"session_id": ensure_record_id(str(session["id"]))},
        )
        return self._principal_from_user(user)

    async def logout(self, token: str) -> None:
        await repo_query(
            "UPDATE auth_session SET revoked_at = time::now() "
            "WHERE token_hash = $token_hash AND revoked_at = NONE",
            {"token_hash": self._token_hash(token)},
        )

    async def update_profile(
        self,
        user_id: str,
        name: str,
        email: str,
        current_password: Optional[str] = None,
    ) -> AuthPrincipal:
        user = await self.get_user(user_id)
        normalized_name = self._validate_name(name)
        normalized_email = self._normalize_email(email)

        if normalized_email != str(user["email"]):
            password_hash = user.get("password_hash")
            if (
                not password_hash
                or not current_password
                or not self.password_hasher.verify(
                    current_password, str(password_hash)
                )
            ):
                raise InvalidInputError("Current password is incorrect")
            existing = await repo_query(
                "SELECT id FROM auth_user WHERE email = $email LIMIT 1",
                {"email": normalized_email},
            )
            if existing and str(existing[0]["id"]) != user_id:
                raise ConflictError("An account with this email already exists")

        try:
            updated = await repo_query(
                "UPDATE $user_id MERGE $data RETURN AFTER",
                {
                    "user_id": ensure_record_id(user_id),
                    "data": {
                        "name": normalized_name,
                        "email": normalized_email,
                        "updated": datetime.now(timezone.utc),
                    },
                },
            )
        except RuntimeError:
            duplicate = await repo_query(
                "SELECT id FROM auth_user WHERE email = $email LIMIT 1",
                {"email": normalized_email},
            )
            if duplicate and str(duplicate[0]["id"]) != user_id:
                raise ConflictError("An account with this email already exists")
            raise
        if not updated:
            raise AuthenticationError("Account is unavailable")
        return self._principal_from_user(updated[0])

    async def change_password(
        self,
        user_id: str,
        current_password: str,
        new_password: str,
        current_token: str,
    ) -> None:
        user = await self.get_user(user_id)
        password_hash = user.get("password_hash")
        if not password_hash:
            raise InvalidInputError("Set a password before changing it")
        if not self.password_hasher.verify(current_password, str(password_hash)):
            raise InvalidInputError("Current password is incorrect")
        self._validate_password(new_password)
        if self.password_hasher.verify(new_password, str(password_hash)):
            raise InvalidInputError("New password must be different")

        await repo_query(
            "UPDATE $user_id MERGE $data",
            {
                "user_id": ensure_record_id(user_id),
                "data": {
                    "password_hash": self.password_hasher.hash(new_password),
                    "updated": datetime.now(timezone.utc),
                },
            },
        )
        await repo_query(
            "UPDATE auth_session SET revoked_at = time::now() "
            "WHERE user = $user_id AND token_hash != $token_hash "
            "AND revoked_at = NONE",
            {
                "user_id": ensure_record_id(user_id),
                "token_hash": self._token_hash(current_token),
            },
        )

    async def initialize_password(
        self,
        user_id: str,
        new_password: str,
        current_token: str,
    ) -> AuthPrincipal:
        user = await self.get_user(user_id)
        if user.get("password_hash"):
            raise InvalidInputError("A local password is already set")
        self._validate_password(new_password)
        updated = await repo_query(
            "UPDATE $user_id MERGE $data RETURN AFTER",
            {
                "user_id": ensure_record_id(user_id),
                "data": {
                    "password_hash": self.password_hasher.hash(new_password),
                    "updated": datetime.now(timezone.utc),
                },
            },
        )
        if not updated:
            raise AuthenticationError("Account is unavailable")
        await repo_query(
            "UPDATE auth_session SET revoked_at = time::now() "
            "WHERE user = $user_id AND token_hash != $token_hash "
            "AND revoked_at = NONE",
            {
                "user_id": ensure_record_id(user_id),
                "token_hash": self._token_hash(current_token),
            },
        )
        return self._principal_from_user(updated[0])

    async def create_session(self, user: dict[str, Any]) -> AuthResult:
        token = secrets.token_urlsafe(48)
        now = datetime.now(timezone.utc)
        expires_at = now + self.session_lifetime
        await repo_query(
            "CREATE auth_session CONTENT $data",
            {
                "data": {
                    "user": ensure_record_id(str(user["id"])),
                    "token_hash": self._token_hash(token),
                    "created": now,
                    "last_seen_at": now,
                    "expires_at": expires_at,
                    "revoked_at": None,
                }
            },
        )
        return AuthResult(
            token=token,
            principal=self._principal_from_user(user),
            expires_at=expires_at,
        )

    async def adopt_legacy_data(self, user_id: str) -> None:
        owner = ensure_record_id(user_id)
        for table in self.owned_tables:
            await repo_query(
                f"UPDATE {table} SET owner_id = $owner WHERE owner_id = NONE",
                {"owner": owner},
            )
        legacy_defaults_result: Any = await repo_query(
            "SELECT * FROM ONLY open_notebook:default_models"
        )
        legacy_defaults = (
            legacy_defaults_result[0]
            if isinstance(legacy_defaults_result, list) and legacy_defaults_result
            else legacy_defaults_result
            if isinstance(legacy_defaults_result, dict)
            else {}
        )
        defaults = {
            field: legacy_defaults.get(field)
            for field in self.default_model_fields
            if legacy_defaults and legacy_defaults.get(field)
        }
        await repo_query(
            "CREATE model_defaults CONTENT $data",
            {"data": {"owner_id": owner, **defaults}},
        )
        await self._adopt_legacy_record(
            "open_notebook:content_settings",
            "content_settings",
            owner,
            self.content_setting_fields,
        )
        await self._adopt_legacy_record(
            "open_notebook:default_prompts",
            "default_prompts",
            owner,
            ("transformation_instructions",),
        )

    async def _adopt_legacy_record(
        self,
        legacy_record_id: str,
        table_name: str,
        owner: Any,
        fields: tuple[str, ...],
    ) -> None:
        legacy_result: Any = await repo_query(
            f"SELECT * FROM ONLY {legacy_record_id}"
        )
        legacy = (
            legacy_result[0]
            if isinstance(legacy_result, list) and legacy_result
            else legacy_result
            if isinstance(legacy_result, dict)
            else {}
        )
        data = {
            field: legacy[field]
            for field in fields
            if legacy and field in legacy
        }
        await repo_query(
            f"CREATE {table_name} CONTENT $data",
            {"data": {"owner_id": owner, **data}},
        )

    def _principal_from_user(self, user: dict[str, Any]) -> AuthPrincipal:
        return AuthPrincipal(
            user_id=str(user["id"]),
            email=str(user["email"]),
            name=str(user["name"]),
            role=str(user["role"]),
            has_password=bool(user.get("password_hash")),
        )

    async def get_user(self, user_id: str) -> dict[str, Any]:
        users = await repo_query(
            "SELECT * FROM $user_id LIMIT 1",
            {"user_id": ensure_record_id(user_id)},
        )
        if not users:
            raise AuthenticationError("Account is unavailable")
        return users[0]

    def verify_password(self, user: dict[str, Any], password: str) -> bool:
        password_hash = user.get("password_hash")
        return bool(password_hash) and self.password_hasher.verify(
            password, str(password_hash)
        )

    def _normalize_email(self, email: str) -> str:
        normalized = email.strip().lower()
        if len(normalized) > 254 or not re.fullmatch(
            r"[^\s@]+@[^\s@]+\.[^\s@]+", normalized
        ):
            raise InvalidInputError("Enter a valid email address")
        return normalized

    def _validate_name(self, name: str) -> str:
        normalized = " ".join(name.strip().split())
        if len(normalized) < 2 or len(normalized) > 80:
            raise InvalidInputError("Name must be between 2 and 80 characters")
        return normalized

    def _validate_password(self, password: str) -> None:
        if len(password) < 10 or len(password) > 128:
            raise InvalidInputError("Password must be between 10 and 128 characters")

    def _token_hash(self, token: str) -> str:
        return hashlib.sha256(token.encode("utf-8")).hexdigest()
