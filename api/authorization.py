from fastapi import HTTPException

from open_notebook.authentication.context import get_auth_principal


def require_owner() -> None:
    principal = get_auth_principal()
    if not principal or principal.role != "owner":
        raise HTTPException(status_code=403, detail="Workspace owner access required")
