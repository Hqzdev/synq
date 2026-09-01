from typing import Any, Dict, Optional

from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.domain.ai import AiTask


class AiActivityRecorder:
    async def start(
        self,
        notebook_id: str,
        action: str,
        target_type: Optional[str] = None,
        target_id: Optional[str] = None,
        command_id: Optional[str] = None,
        parameters: Optional[Dict[str, Any]] = None,
    ) -> AiTask:
        task = await self._existing(notebook_id, action, command_id)
        if task is None:
            task = AiTask(
                notebook=notebook_id,
                action=action,
                status="queued",
                target_type=target_type,
                target_id=target_id,
                command=command_id,
                parameters=parameters,
            )
            await task.save()
        task.target_type = target_type or task.target_type
        task.target_id = target_id or task.target_id
        task.parameters = parameters or task.parameters
        await task.mark_running()
        return task

    async def complete(
        self,
        task: AiTask,
        target_type: str,
        target_id: str,
    ) -> None:
        await task.mark_completed(target_type, target_id)

    async def fail(self, task: Optional[AiTask], error: Exception) -> None:
        if task is not None:
            await task.mark_failed(str(error))

    async def _existing(
        self,
        notebook_id: str,
        action: str,
        command_id: Optional[str],
    ) -> Optional[AiTask]:
        if not command_id:
            return None
        rows = await repo_query(
            "SELECT * FROM ai_task WHERE notebook = $notebook AND action = $action AND command = $command LIMIT 1",
            {
                "notebook": ensure_record_id(notebook_id),
                "action": action,
                "command": ensure_record_id(command_id),
            },
        )
        return AiTask(**rows[0]) if rows else None
