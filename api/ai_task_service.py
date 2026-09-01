from datetime import datetime
from typing import Any, Dict, List, Literal, Optional

from surreal_commands import submit_command

from open_notebook.authentication.context import get_owner_id, get_owner_record_id
from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.domain.ai import AiTask
from open_notebook.domain.notebook import Notebook
from open_notebook.exceptions import NotFoundError


class AiTaskService:
    async def submit_summary(
        self,
        notebook_id: str,
        detail: Literal["brief", "detailed"],
        vocabulary: Literal["simple", "academic"],
        target_note_id: Optional[str] = None,
    ) -> AiTask:
        await Notebook.get(notebook_id)
        task = AiTask(
            notebook=notebook_id,
            action="summary.regenerate" if target_note_id else "summary.generate",
            status="queued",
            parameters={
                "detail": detail,
                "vocabulary": vocabulary,
                "target_note_id": target_note_id,
            },
        )
        await task.save()
        try:
            import commands.summary_commands  # noqa: F401

            command_id = submit_command(
                "open_notebook",
                "generate_summary",
                {
                    "task_id": str(task.id),
                    "notebook_id": notebook_id,
                    "detail": detail,
                    "vocabulary": vocabulary,
                    "target_note_id": target_note_id,
                    "owner_id": get_owner_id(),
                },
            )
            task.command = str(command_id)
            await task.save()
            owner_id = get_owner_record_id()
            if owner_id:
                await repo_query(
                    "CREATE auth_command CONTENT $data",
                    {
                        "data": {
                            "command_id": ensure_record_id(str(command_id)),
                            "owner_id": owner_id,
                        }
                    },
                )
            return task
        except Exception as error:
            await task.mark_failed(str(error))
            raise

    async def record(
        self,
        notebook_id: str,
        action: str,
        status: Literal["completed", "failed"],
        target_type: Optional[str] = None,
        target_id: Optional[str] = None,
        parameters: Optional[Dict[str, Any]] = None,
        error: Optional[str] = None,
    ) -> AiTask:
        task = AiTask(
            notebook=notebook_id,
            action=action,
            status=status,
            target_type=target_type,
            target_id=target_id,
            parameters=parameters,
            error=error,
            started_at=datetime.now(),
            completed_at=datetime.now(),
        )
        await task.save()
        return task

    async def list(
        self,
        notebook_id: Optional[str] = None,
        action: Optional[str] = None,
        status: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> List[Dict[str, Any]]:
        clauses = []
        params: Dict[str, Any] = {"limit": min(max(limit, 1), 100), "offset": max(offset, 0)}
        owner_id = get_owner_record_id()
        if owner_id:
            clauses.append("owner_id = $owner_id")
            params["owner_id"] = owner_id
        if notebook_id:
            clauses.append("notebook = $notebook")
            params["notebook"] = ensure_record_id(notebook_id)
        if action:
            clauses.append("action = $action")
            params["action"] = action
        if status:
            clauses.append("status = $status")
            params["status"] = status
        where = f" WHERE {' AND '.join(clauses)}" if clauses else ""
        return await repo_query(
            "SELECT *, notebook.name AS notebook_name FROM ai_task"
            f"{where} ORDER BY created DESC LIMIT $limit START $offset",
            params,
        )

    async def get(self, task_id: str) -> Dict[str, Any]:
        task_record = ensure_record_id(task_id)
        clauses = ["id = $task"]
        params: Dict[str, Any] = {"task": task_record}
        owner_id = get_owner_record_id()
        if owner_id:
            clauses.append("owner_id = $owner_id")
            params["owner_id"] = owner_id
        rows = await repo_query(
            "SELECT *, notebook.name AS notebook_name FROM ai_task "
            f"WHERE {' AND '.join(clauses)} LIMIT 1",
            params,
        )
        if not rows:
            raise NotFoundError("AI task not found")
        return rows[0]
