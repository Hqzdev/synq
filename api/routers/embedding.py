from fastapi import APIRouter, HTTPException
from loguru import logger

from api.command_service import CommandService
from api.models import EmbedRequest, EmbedResponse
from open_notebook.ai.models import model_manager
from open_notebook.authentication.context import get_owner_id
from open_notebook.domain.notebook import Note, Source
from open_notebook.exceptions import (
    NotFoundError,
    OpenNotebookError,
)

router = APIRouter()


@router.post("/embed", response_model=EmbedResponse)
async def embed_content(embed_request: EmbedRequest):
    """Embed content for vector search."""
    try:
        # Check if embedding model is available
        if not await model_manager.get_embedding_model():
            raise HTTPException(
                status_code=400,
                detail="No embedding model configured. Please configure one in the Models section.",
            )

        item_id = embed_request.item_id
        item_type = embed_request.item_type.lower()

        # Validate item type
        if item_type not in ["source", "note"]:
            raise HTTPException(
                status_code=400, detail="Item type must be either 'source' or 'note'"
            )

        # Branch based on processing mode
        if embed_request.async_processing:
            # ASYNC PATH: Submit command for background processing
            logger.info(f"Using async processing for {item_type} {item_id}")

            try:
                # Import commands to ensure they're registered
                import commands.embedding_commands  # noqa: F401

                # Submit type-specific command
                if item_type == "source":
                    await Source.get(item_id)
                    command_name = "embed_source"
                    command_input = {
                        "source_id": item_id,
                        "owner_id": get_owner_id(),
                    }
                else:  # note
                    await Note.get(item_id)
                    command_name = "embed_note"
                    command_input = {
                        "note_id": item_id,
                        "owner_id": get_owner_id(),
                    }

                command_id = await CommandService.submit_command_job(
                    "open_notebook",
                    command_name,
                    command_input,
                )

                logger.info(f"Submitted async {command_name} command: {command_id}")

                return EmbedResponse(
                    success=True,
                    message="Embedding queued for background processing",
                    item_id=item_id,
                    item_type=item_type,
                    command_id=str(command_id) if command_id is not None else None,
                )

            except Exception as e:
                logger.error(f"Failed to submit async embedding command: {e}")
                raise HTTPException(
                    status_code=500, detail=f"Failed to queue embedding: {str(e)}"
                )

        else:
            logger.info(f"Using domain model path for {item_type} {item_id}")

            import commands.embedding_commands  # noqa: F401

            if item_type == "source":
                source_item = await Source.get(item_id)
                if not source_item.full_text or not source_item.full_text.strip():
                    raise HTTPException(
                        status_code=400,
                        detail="Source has no text to embed",
                    )
                command_name = "embed_source"
                command_input = {
                    "source_id": item_id,
                    "owner_id": get_owner_id(),
                }
                message = "Source embedding job submitted"
            else:
                note_item = await Note.get(item_id)
                if not note_item.content or not note_item.content.strip():
                    raise HTTPException(
                        status_code=400,
                        detail="Note has no content to embed",
                    )
                command_name = "embed_note"
                command_input = {
                    "note_id": item_id,
                    "owner_id": get_owner_id(),
                }
                message = "Note embedding job submitted"

            command_id = await CommandService.submit_command_job(
                "open_notebook",
                command_name,
                command_input,
            )

            return EmbedResponse(
                success=True,
                message=message,
                item_id=item_id,
                item_type=item_type,
                command_id=str(command_id) if command_id is not None else None,
            )

    except HTTPException:
        raise
    except NotFoundError:
        raise HTTPException(
            status_code=404, detail=f"{embed_request.item_type} not found"
        )
    except OpenNotebookError:
        raise
    except Exception as e:
        logger.error(
            f"Error embedding {embed_request.item_type} {embed_request.item_id}: {str(e)}"
        )
        raise HTTPException(
            status_code=500, detail=f"Error embedding content: {str(e)}"
        )
