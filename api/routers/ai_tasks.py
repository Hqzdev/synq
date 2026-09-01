from typing import Any, Dict, List, Literal, Optional

from fastapi import APIRouter, Query, status
from pydantic import BaseModel, Field

from api.ai_task_service import AiTaskService
from open_notebook.domain.ai import AiTask

router = APIRouter()
service = AiTaskService()


class SummaryCreateRequest(BaseModel):
    detail: Literal["brief", "detailed"]
    vocabulary: Literal["simple", "academic"]


class AiTaskResponse(BaseModel):
    id: str
    notebook_id: str
    notebook_name: Optional[str] = None
    action: str
    status: str
    model_id: Optional[str] = None
    parameters: Optional[Dict[str, Any]] = None
    material_ids: List[str] = Field(default_factory=list)
    selected_material_ids: List[str] = Field(default_factory=list)
    target_type: Optional[str] = None
    target_id: Optional[str] = None
    command_id: Optional[str] = None
    error: Optional[str] = None
    created: Optional[str] = None
    updated: Optional[str] = None
    started_at: Optional[str] = None
    completed_at: Optional[str] = None


def _response(task: AiTask | Dict[str, Any]) -> AiTaskResponse:
    data = task.model_dump() if isinstance(task, AiTask) else task
    notebook_name = data.get("notebook_name")
    if isinstance(notebook_name, list):
        notebook_name = notebook_name[0] if notebook_name else None
    return AiTaskResponse(
        id=str(data.get("id") or ""),
        notebook_id=str(data.get("notebook") or ""),
        notebook_name=str(notebook_name) if notebook_name else None,
        action=str(data.get("action") or ""),
        status=str(data.get("status") or ""),
        model_id=str(data["model_id"]) if data.get("model_id") else None,
        parameters=data.get("parameters"),
        material_ids=[str(value) for value in data.get("material_ids") or []],
        selected_material_ids=[
            str(value) for value in data.get("selected_material_ids") or []
        ],
        target_type=data.get("target_type"),
        target_id=data.get("target_id"),
        command_id=str(data["command"]) if data.get("command") else None,
        error=data.get("error"),
        created=str(data["created"]) if data.get("created") else None,
        updated=str(data["updated"]) if data.get("updated") else None,
        started_at=str(data["started_at"]) if data.get("started_at") else None,
        completed_at=str(data["completed_at"]) if data.get("completed_at") else None,
    )


@router.post(
    "/notebooks/{notebook_id}/summaries",
    response_model=AiTaskResponse,
    status_code=status.HTTP_202_ACCEPTED,
)
async def create_summary(
    notebook_id: str,
    request: SummaryCreateRequest,
) -> AiTaskResponse:
    task = await service.submit_summary(
        notebook_id,
        request.detail,
        request.vocabulary,
    )
    return _response(task)


@router.get("/ai-tasks", response_model=List[AiTaskResponse])
async def list_ai_tasks(
    notebook_id: Optional[str] = None,
    action: Optional[str] = None,
    task_status: Optional[str] = Query(None, alias="status"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
) -> List[AiTaskResponse]:
    tasks = await service.list(
        notebook_id=notebook_id,
        action=action,
        status=task_status,
        limit=limit,
        offset=offset,
    )
    return [_response(task) for task in tasks]


@router.get("/ai-tasks/{task_id}", response_model=AiTaskResponse)
async def get_ai_task(task_id: str) -> AiTaskResponse:
    return _response(await service.get(task_id))
