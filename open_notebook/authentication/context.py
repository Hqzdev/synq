from contextlib import contextmanager
from contextvars import ContextVar, Token
from dataclasses import dataclass
from typing import Iterator, Optional

from open_notebook.database.repository import ensure_record_id


@dataclass(frozen=True)
class AuthPrincipal:
    user_id: Optional[str]
    email: str
    name: str
    role: str
    legacy_admin: bool = False
    has_password: bool = True


_principal: ContextVar[Optional[AuthPrincipal]] = ContextVar(
    "auth_principal", default=None
)


def get_auth_principal() -> Optional[AuthPrincipal]:
    return _principal.get()


def set_auth_principal(principal: AuthPrincipal) -> Token:
    return _principal.set(principal)


def reset_auth_principal(token: Token) -> None:
    _principal.reset(token)


def get_owner_id() -> Optional[str]:
    principal = get_auth_principal()
    if not principal or principal.legacy_admin:
        return None
    return principal.user_id


def get_owner_record_id():
    owner_id = get_owner_id()
    return ensure_record_id(owner_id) if owner_id else None


def is_owner_scope_active() -> bool:
    return get_owner_id() is not None


@contextmanager
def owner_scope(owner_id: Optional[str]) -> Iterator[None]:
    if not owner_id:
        yield
        return
    token = set_auth_principal(
        AuthPrincipal(
            user_id=str(owner_id),
            email="",
            name="Background job",
            role="member",
        )
    )
    try:
        yield
    finally:
        reset_auth_principal(token)
