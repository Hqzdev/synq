from datetime import datetime
from typing import Any, Dict, List, Literal, Optional

from fastapi import APIRouter, HTTPException, Query
from loguru import logger

from api.models import NoteCreate, NoteResponse, NoteUpdate
from api.note_lifecycle_service import NoteLifecycleService
from api.routers.ai_tasks import AiTaskResponse
from api.routers.ai_tasks import _response as ai_task_response
from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.domain.ai import NoteRevision
from open_notebook.domain.notebook import Note
from open_notebook.exceptions import (
    InvalidInputError,
    NotFoundError,
    OpenNotebookError,
)

router = APIRouter()
lifecycle = NoteLifecycleService()


async def _note_response(
    note: Note,
    command_id: Optional[str] = None,
) -> NoteResponse:
    try:
        revision_rows = await repo_query(
            "SELECT count() AS count FROM note_revision WHERE note = $note GROUP ALL",
            {"note": ensure_record_id(str(note.id))},
        )
    except Exception:
        revision_rows = []
    revision_count = int(revision_rows[0]["count"]) if revision_rows else 0
    status_value = getattr(note, "status", None)
    status_value = status_value if status_value in {"draft", "accepted", "trashed"} else "accepted"
    generation_value = getattr(note, "generation", None)
    citations_value = getattr(note, "citations", None)
    trashed_at_value = getattr(note, "trashed_at", None)
    return NoteResponse(
        id=note.id or "",
        title=note.title,
        content=note.content,
        note_type=note.note_type,
        status=status_value,
        generation=generation_value if isinstance(generation_value, dict) else None,
        citations=citations_value if isinstance(citations_value, list) else [],
        revision_count=revision_count,
        trashed_at=str(trashed_at_value) if isinstance(trashed_at_value, datetime) else None,
        created=str(note.created),
        updated=str(note.updated),
        command_id=command_id,
    )


@router.get("/notes", response_model=List[NoteResponse])
async def get_notes(
    notebook_id: Optional[str] = Query(None, description="Filter by notebook ID"),
):
    """Get all notes with optional notebook filtering."""
    try:
        if notebook_id:
            # Get notes for a specific notebook
            from open_notebook.domain.notebook import Notebook

            notebook = await Notebook.get(notebook_id)
            notes = await notebook.get_notes()
        else:
            # Get all notes
            notes = await Note.get_all(order_by="updated desc")

        return [
            await _note_response(note)
            for note in notes
            if note.status != "trashed"
        ]
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error fetching notes: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching notes: {str(e)}")


@router.post("/notes", response_model=NoteResponse)
async def create_note(note_data: NoteCreate):
    """Create a new note."""
    try:
        # Auto-generate title if not provided and it's an AI note
        title = note_data.title
        if not title and note_data.note_type == "ai" and note_data.content:
            from open_notebook.graphs.prompt import graph as prompt_graph

            prompt = "Based on the Note below, please provide a Title for this content, with max 15 words"
            # LangGraph accepts a partial state dict at runtime, but its typed
            # overloads require the full state type (langgraph typing limitation).
            result = await prompt_graph.ainvoke(  # type: ignore[call-overload]
                {
                    "input_text": note_data.content,
                    "prompt": prompt,
                }
            )
            title = result.get("output", "Untitled Note")

        # Validate note_type
        note_type: Optional[Literal["human", "ai"]] = None
        if note_data.note_type in ("human", "ai"):
            note_type = note_data.note_type  # type: ignore[assignment]
        elif note_data.note_type is not None:
            raise HTTPException(
                status_code=400, detail="note_type must be 'human' or 'ai'"
            )

        new_note = Note(
            title=title,
            content=note_data.content,
            note_type=note_type,
            status=note_data.status,
        )
        command_id = await new_note.save()

        # Add to notebook if specified
        if note_data.notebook_id:
            from open_notebook.domain.notebook import Notebook

            # Verify the notebook exists (raises NotFoundError -> 404)
            await Notebook.get(note_data.notebook_id)
            await new_note.add_to_notebook(note_data.notebook_id)

        return await _note_response(
            new_note,
            str(command_id) if command_id else None,
        )
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Notebook not found")
    except InvalidInputError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error creating note: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating note: {str(e)}")


@router.get("/notes/{note_id}", response_model=NoteResponse)
async def get_note(note_id: str):
    """Get a specific note by ID."""
    try:
        note = await Note.get(note_id)

        return await _note_response(note)
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Note not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error fetching note {note_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching note: {str(e)}")


@router.put("/notes/{note_id}", response_model=NoteResponse)
async def update_note(note_id: str, note_update: NoteUpdate):
    """Update a note."""
    try:
        note = await Note.get(note_id)
        if note.note_type == "ai":
            await NoteRevision.capture(note)

        # Update only provided fields
        if note_update.title is not None:
            note.title = note_update.title
        if note_update.content is not None:
            note.content = note_update.content
        if note_update.note_type is not None:
            if note_update.note_type in ("human", "ai"):
                note.note_type = note_update.note_type  # type: ignore[assignment]
            else:
                raise HTTPException(
                    status_code=400, detail="note_type must be 'human' or 'ai'"
                )
        if note_update.status is not None:
            note.status = note_update.status

        command_id = await note.save()

        return await _note_response(
            note,
            str(command_id) if command_id else None,
        )
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Note not found")
    except InvalidInputError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error updating note {note_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating note: {str(e)}")


@router.delete("/notes/{note_id}")
async def delete_note(note_id: str):
    """Delete a note."""
    try:
        note = await Note.get(note_id)

        if note.note_type == "ai":
            await lifecycle.trash(note_id)
            return {"message": "Note moved to trash"}

        await note.delete()
        return {"message": "Note deleted successfully"}
    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Note not found")
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(f"Error deleting note {note_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error deleting note: {str(e)}")


def _revision_response(revision: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": str(revision.get("id") or ""),
        "note_id": str(revision.get("note") or ""),
        "ai_task_id": str(revision["ai_task"]) if revision.get("ai_task") else None,
        "title": revision.get("title"),
        "content": revision.get("content"),
        "status": revision.get("status"),
        "generation": revision.get("generation"),
        "citations": revision.get("citations"),
        "created": str(revision["created"]) if revision.get("created") else None,
    }


@router.post("/notes/{note_id}/accept", response_model=NoteResponse)
async def accept_note(note_id: str) -> NoteResponse:
    return await _note_response(await lifecycle.accept(note_id))


@router.post("/notes/{note_id}/regenerate", response_model=AiTaskResponse)
async def regenerate_note(note_id: str) -> AiTaskResponse:
    return ai_task_response(await lifecycle.regenerate(note_id))


@router.post("/notes/{note_id}/restore", response_model=NoteResponse)
async def restore_note(note_id: str) -> NoteResponse:
    return await _note_response(await lifecycle.restore(note_id))


@router.get("/notes/{note_id}/revisions")
async def get_note_revisions(note_id: str) -> List[Dict[str, Any]]:
    revisions = await lifecycle.revisions(note_id)
    return [_revision_response(revision) for revision in revisions]


@router.post(
    "/notes/{note_id}/revisions/{revision_id}/restore",
    response_model=NoteResponse,
)
async def restore_note_revision(note_id: str, revision_id: str) -> NoteResponse:
    note = await lifecycle.restore_revision(note_id, revision_id)
    return await _note_response(note)
