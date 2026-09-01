from typing import Literal, Optional

from surreal_commands import CommandInput, CommandOutput, command

from open_notebook.ai.models import ModelManager
from open_notebook.ai.notebook_context import NotebookContextService
from open_notebook.ai.summary import SummaryGenerator
from open_notebook.authentication.context import owner_scope
from open_notebook.database.repository import repo_query
from open_notebook.domain.ai import AiTask, NoteRevision
from open_notebook.domain.notebook import Note
from open_notebook.exceptions import ConfigurationError


class SummaryGenerationInput(CommandInput):
    task_id: str
    notebook_id: str
    detail: Literal["brief", "detailed"]
    vocabulary: Literal["simple", "academic"]
    target_note_id: Optional[str] = None
    owner_id: Optional[str] = None


class SummaryGenerationOutput(CommandOutput):
    success: bool
    task_id: str
    note_id: str


@command(
    "generate_summary",
    app="open_notebook",
    retry={
        "max_attempts": 3,
        "wait_strategy": "exponential_jitter",
        "wait_min": 1,
        "wait_max": 60,
        "stop_on": [ValueError, ConfigurationError],
        "retry_log_level": "debug",
    },
)
async def generate_summary_command(
    input_data: SummaryGenerationInput,
) -> SummaryGenerationOutput:
    with owner_scope(input_data.owner_id):
        task = await AiTask.get(input_data.task_id)
        if task.status == "completed" and task.target_id:
            return SummaryGenerationOutput(
                success=True,
                task_id=str(task.id),
                note_id=task.target_id,
            )

        existing_rows = await repo_query(
            "SELECT * FROM note WHERE generation.task_id = $task_id LIMIT 1",
            {"task_id": str(task.id)},
        )
        if existing_rows:
            note = Note(**existing_rows[0])
            await task.mark_completed("note", str(note.id))
            return SummaryGenerationOutput(
                success=True,
                task_id=str(task.id),
                note_id=str(note.id),
            )

        try:
            if input_data.execution_context:
                task.command = str(input_data.execution_context.command_id)
            await task.mark_running()
            context = await NotebookContextService().for_summary(input_data.notebook_id)
            task.material_ids = context.available_material_ids
            task.selected_material_ids = context.material_ids
            defaults = await ModelManager().get_defaults()
            task.model_id = defaults.default_chat_model
            await task.save()
            if not context.material_ids or not context.context.strip():
                raise ValueError("No ready materials are available for this notebook")

            summary = await SummaryGenerator().generate(
                context=context.context,
                detail=input_data.detail,
                vocabulary=input_data.vocabulary,
                allowed_ids=context.material_ids,
            )
            generation = {
                "task_id": str(task.id),
                "detail": input_data.detail,
                "vocabulary": input_data.vocabulary,
                "material_ids": context.material_ids,
            }
            if input_data.target_note_id:
                note = await Note.get(input_data.target_note_id)
                await NoteRevision.capture(note, str(task.id))
                note.title = summary.title
                note.content = summary.content
                note.status = "draft"
                note.generation = generation
                note.citations = summary.citations
                note.trashed_at = None
            else:
                note = Note(
                    title=summary.title,
                    content=summary.content,
                    note_type="ai",
                    status="draft",
                    generation=generation,
                    citations=summary.citations,
                )
            await note.save()
            if not input_data.target_note_id:
                await note.add_to_notebook(input_data.notebook_id)
            await NoteRevision.capture(note, str(task.id))
            await task.mark_completed("note", str(note.id))
            return SummaryGenerationOutput(
                success=True,
                task_id=str(task.id),
                note_id=str(note.id),
            )
        except Exception as error:
            await task.mark_failed(str(error))
            raise
