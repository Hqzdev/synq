from datetime import datetime
from typing import Any, Dict, List, Literal, Optional, cast

from api.ai_task_service import AiTaskService
from open_notebook.authentication.context import get_owner_record_id
from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.domain.ai import NoteRevision
from open_notebook.domain.notebook import Note
from open_notebook.exceptions import InvalidInputError, NotFoundError

NoteStatus = Literal["draft", "accepted", "trashed"]


class NoteLifecycleService:
    def __init__(self, task_service: Optional[AiTaskService] = None) -> None:
        self.task_service = task_service or AiTaskService()

    def _status(self, value: Any, fallback: NoteStatus = "draft") -> NoteStatus:
        if value in {"draft", "accepted", "trashed"}:
            return cast(NoteStatus, value)
        return fallback

    async def notebook_id(self, note_id: str) -> str:
        note_record = ensure_record_id(note_id)
        rows = await repo_query(
            "SELECT in FROM artifact WHERE out = $note LIMIT 1",
            {"note": note_record},
        )
        if rows:
            return str(rows[0]["in"])
        rows = await repo_query(
            "SELECT out FROM artifact WHERE in = $note LIMIT 1",
            {"note": note_record},
        )
        if rows:
            return str(rows[0]["out"])
        raise NotFoundError("Notebook for note not found")

    async def accept(self, note_id: str) -> Note:
        note = await Note.get(note_id)
        if note.note_type != "ai":
            raise InvalidInputError("Only AI notes require acceptance")
        notebook_id = await self.notebook_id(note_id)
        await NoteRevision.capture(note)
        note.status = "accepted"
        note.trashed_at = None
        await note.save()
        await self.task_service.record(
            notebook_id,
            "summary.accept",
            "completed",
            "note",
            str(note.id),
        )
        return note

    async def trash(self, note_id: str) -> Note:
        note = await Note.get(note_id)
        notebook_id = await self.notebook_id(note_id)
        await NoteRevision.capture(note)
        note.status = "trashed"
        note.trashed_at = datetime.now()
        await note.save()
        await self.task_service.record(
            notebook_id,
            "note.trash",
            "completed",
            "note",
            str(note.id),
        )
        return note

    async def restore(self, note_id: str) -> Note:
        note = await Note.get(note_id)
        if note.status != "trashed":
            raise InvalidInputError("Note is not trashed")
        notebook_id = await self.notebook_id(note_id)
        rows = await self.revisions(note_id)
        previous = next(
            (row for row in rows if str(row.get("status")) != "trashed"),
            None,
        )
        await NoteRevision.capture(note)
        note.status = self._status(previous.get("status") if previous else None)
        note.trashed_at = None
        if previous:
            note.title = previous.get("title")
            note.content = previous.get("content")
            note.generation = previous.get("generation")
            note.citations = previous.get("citations")
        await note.save()
        await self.task_service.record(
            notebook_id,
            "note.restore",
            "completed",
            "note",
            str(note.id),
        )
        return note

    async def revisions(self, note_id: str) -> List[Dict[str, Any]]:
        await Note.get(note_id)
        clauses = ["note = $note"]
        params: Dict[str, Any] = {"note": ensure_record_id(note_id)}
        owner_id = get_owner_record_id()
        if owner_id:
            clauses.append("owner_id = $owner_id")
            params["owner_id"] = owner_id
        return await repo_query(
            "SELECT * FROM note_revision "
            f"WHERE {' AND '.join(clauses)} ORDER BY created DESC",
            params,
        )

    async def restore_revision(self, note_id: str, revision_id: str) -> Note:
        note = await Note.get(note_id)
        revision = await NoteRevision.get(revision_id)
        if str(revision.note) != str(note.id):
            raise NotFoundError("Revision not found for note")
        notebook_id = await self.notebook_id(note_id)
        await NoteRevision.capture(note)
        note.title = revision.title
        note.content = revision.content
        note.status = self._status(revision.status)
        note.generation = revision.generation
        note.citations = revision.citations
        note.trashed_at = None if revision.status != "trashed" else note.trashed_at
        await note.save()
        await self.task_service.record(
            notebook_id,
            "note.revision.restore",
            "completed",
            "note",
            str(note.id),
            {"revision_id": revision_id},
        )
        return note

    async def regenerate(self, note_id: str):
        note = await Note.get(note_id)
        if note.note_type != "ai" or not note.generation:
            raise InvalidInputError("Only generated AI notes can be regenerated")
        notebook_id = await self.notebook_id(note_id)
        detail = note.generation.get("detail", "brief")
        vocabulary = note.generation.get("vocabulary", "simple")
        return await self.task_service.submit_summary(
            notebook_id,
            detail,
            vocabulary,
            target_note_id=note_id,
        )
