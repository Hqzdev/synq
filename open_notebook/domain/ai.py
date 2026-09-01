from datetime import datetime
from typing import Any, ClassVar, Dict, List, Literal, Optional

from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.domain.base import ObjectModel
from open_notebook.domain.notebook import Note


class AiTask(ObjectModel):
    table_name: ClassVar[str] = "ai_task"
    nullable_fields: ClassVar[set[str]] = {
        "model_id",
        "parameters",
        "material_ids",
        "selected_material_ids",
        "target_type",
        "target_id",
        "command",
        "error",
        "started_at",
        "completed_at",
    }
    notebook: str
    action: str
    status: Literal["queued", "running", "completed", "failed", "cancelled"]
    model_id: Optional[str] = None
    parameters: Optional[Dict[str, Any]] = None
    material_ids: Optional[List[str]] = None
    selected_material_ids: Optional[List[str]] = None
    target_type: Optional[str] = None
    target_id: Optional[str] = None
    command: Optional[str] = None
    error: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    def _prepare_save_data(self) -> Dict[str, Any]:
        data = super()._prepare_save_data()
        for field in ("notebook", "model_id", "command"):
            if data.get(field):
                data[field] = ensure_record_id(data[field])
        return data

    async def mark_running(self) -> None:
        self.status = "running"
        self.started_at = datetime.now()
        self.error = None
        await self.save()

    async def mark_completed(self, target_type: str, target_id: str) -> None:
        self.status = "completed"
        self.target_type = target_type
        self.target_id = target_id
        self.completed_at = datetime.now()
        self.error = None
        await self.save()

    async def mark_failed(self, error: str) -> None:
        self.status = "failed"
        self.error = error
        self.completed_at = datetime.now()
        await self.save()


class NoteRevision(ObjectModel):
    table_name: ClassVar[str] = "note_revision"
    nullable_fields: ClassVar[set[str]] = {
        "ai_task",
        "title",
        "content",
        "generation",
        "citations",
    }
    note: str
    ai_task: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None
    status: str
    generation: Optional[Dict[str, Any]] = None
    citations: Optional[List[Dict[str, Any]]] = None

    def _prepare_save_data(self) -> Dict[str, Any]:
        data = super()._prepare_save_data()
        for field in ("note", "ai_task"):
            if data.get(field):
                data[field] = ensure_record_id(data[field])
        return data

    @classmethod
    async def capture(
        cls,
        note: Note,
        ai_task_id: Optional[str] = None,
    ) -> "NoteRevision":
        revision = cls(
            note=str(note.id),
            ai_task=ai_task_id,
            title=note.title,
            content=note.content,
            status=note.status or "accepted",
            generation=note.generation,
            citations=note.citations,
        )
        await revision.save()
        return revision


class SourceSegment(ObjectModel):
    table_name: ClassVar[str] = "source_segment"
    nullable_fields: ClassVar[set[str]] = {"locator"}
    source: str
    sequence: int
    content: str
    locator: Optional[Dict[str, Any]] = None

    def _prepare_save_data(self) -> Dict[str, Any]:
        data = super()._prepare_save_data()
        data["source"] = ensure_record_id(data["source"])
        return data

    @classmethod
    async def replace(
        cls,
        source_id: str,
        segments: List[Dict[str, Any]],
    ) -> None:
        source_record = ensure_record_id(source_id)
        await repo_query("DELETE source_segment WHERE source = $source", {"source": source_record})
        for sequence, segment in enumerate(segments):
            content = str(segment.get("content") or "").strip()
            if not content:
                continue
            record = cls(
                source=source_id,
                sequence=sequence,
                content=content,
                locator=segment.get("locator"),
            )
            await record.save()
