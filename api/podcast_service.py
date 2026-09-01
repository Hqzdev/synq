from typing import Any, Dict, Optional

from fastapi import HTTPException
from loguru import logger
from pydantic import BaseModel
from surreal_commands import get_command_status

from api.command_service import CommandService
from open_notebook.authentication.context import get_owner_id
from open_notebook.domain.notebook import Notebook
from open_notebook.exceptions import NotFoundError
from open_notebook.podcasts.models import EpisodeProfile, PodcastEpisode, SpeakerProfile


class PodcastGenerationRequest(BaseModel):
    """Request model for podcast generation"""

    episode_profile: str
    speaker_profile: str
    episode_name: str
    content: Optional[str] = None
    notebook_id: Optional[str] = None
    briefing_suffix: Optional[str] = None


class PodcastGenerationResponse(BaseModel):
    """Response model for podcast generation"""

    job_id: str
    status: str
    message: str
    episode_profile: str
    episode_name: str


class PodcastService:
    """Service layer for podcast operations"""

    @staticmethod
    async def submit_generation_job(
        episode_profile_name: str,
        speaker_profile_name: str,
        episode_name: str,
        notebook_id: Optional[str] = None,
        content: Optional[str] = None,
        briefing_suffix: Optional[str] = None,
    ) -> str:
        """Submit a podcast generation job for background processing"""
        try:
            # Validate episode profile exists
            episode_profile = await EpisodeProfile.get_by_name(episode_profile_name)
            if not episode_profile:
                raise ValueError(f"Episode profile '{episode_profile_name}' not found")

            # Resolve the user-facing speaker profile name to a record ID at
            # the API boundary (#630) - everything downstream works with IDs.
            speaker_profile = await SpeakerProfile.resolve(speaker_profile_name)
            if not speaker_profile:
                raise ValueError(f"Speaker profile '{speaker_profile_name}' not found")

            if notebook_id:
                await Notebook.get(notebook_id)

            # Get content from notebook if not provided directly
            if not content and notebook_id:
                try:
                    notebook = await Notebook.get(notebook_id)
                    # Get notebook context (this may need to be adjusted based on actual Notebook implementation)
                    content = (
                        await notebook.get_context()
                        if hasattr(notebook, "get_context")
                        else str(notebook)
                    )
                except Exception as e:
                    logger.warning(
                        f"Failed to get notebook content, using notebook_id as content: {e}"
                    )
                    content = f"Notebook ID: {notebook_id}"

            if not content:
                raise ValueError(
                    "Content is required - provide either content or notebook_id"
                )

            # Prepare command arguments (speaker profile as record ID)
            command_args = {
                "episode_profile": episode_profile_name,
                "speaker_profile": str(speaker_profile.id),
                "episode_name": episode_name,
                "content": str(content),
                "notebook_id": notebook_id,
                "briefing_suffix": briefing_suffix,
                "owner_id": get_owner_id(),
            }

            # Ensure command modules are imported before submitting
            # This is needed because submit_command validates against local registry
            try:
                import commands.podcast_commands  # noqa: F401
            except ImportError as import_err:
                logger.error(f"Failed to import podcast commands: {import_err}")
                raise ValueError("Podcast commands not available")

            job_id = await CommandService.submit_command_job(
                "open_notebook", "generate_podcast", command_args
            )

            # Convert RecordID to string if needed
            if not job_id:
                raise ValueError("Failed to get job_id from submit_command")
            job_id_str = str(job_id)
            logger.info(
                f"Submitted podcast generation job: {job_id_str} for episode '{episode_name}'"
            )
            return job_id_str

        except Exception as e:
            logger.error(f"Failed to submit podcast generation job: {e}")
            raise HTTPException(
                status_code=500,
                detail="Failed to submit podcast generation job",
            )

    @staticmethod
    async def get_job_status(job_id: str) -> Dict[str, Any]:
        """Get status of a podcast generation job"""
        try:
            await CommandService.assert_command_access(job_id)
            status = await get_command_status(job_id)
            return {
                "job_id": job_id,
                "status": status.status if status else "unknown",
                "result": status.result if status else None,
                "error_message": getattr(status, "error_message", None)
                if status
                else None,
                "created": str(status.created)
                if status and hasattr(status, "created") and status.created
                else None,
                "updated": str(status.updated)
                if status and hasattr(status, "updated") and status.updated
                else None,
                "progress": getattr(status, "progress", None) if status else None,
            }
        except NotFoundError as e:
            raise HTTPException(status_code=404, detail=str(e)) from e
        except Exception as e:
            logger.error(f"Failed to get podcast job status: {e}")
            raise HTTPException(status_code=500, detail="Failed to get job status")

    @staticmethod
    async def list_episodes() -> list:
        """List all podcast episodes"""
        try:
            episodes = await PodcastEpisode.get_all(order_by="created desc")
            return episodes
        except Exception as e:
            logger.error(f"Failed to list podcast episodes: {e}")
            raise HTTPException(status_code=500, detail="Failed to list episodes")

    @staticmethod
    async def get_episode(episode_id: str) -> PodcastEpisode:
        """Get a specific podcast episode"""
        try:
            episode = await PodcastEpisode.get(episode_id)
            return episode
        except Exception as e:
            logger.error(f"Failed to get podcast episode {episode_id}: {e}")
            raise HTTPException(status_code=404, detail="Episode not found")


class DefaultProfiles:
    PROFILE_NAME = "quick_start"
    DEFAULT_VOICE_IDS = {
        "azure": "alloy",
        "elevenlabs": "Aria",
        "openai": "alloy",
        "openrouter": "en-US-AvaNeural",
        "xai": "eve",
    }

    @classmethod
    async def ensure_defaults(
        cls,
        language_model_id: Optional[str],
        voice_model_id: Optional[str],
    ) -> bool:
        if not language_model_id or not voice_model_id:
            return False
        if await EpisodeProfile.get_all() or await SpeakerProfile.get_all():
            return False

        from open_notebook.ai.models import Model

        language_model = await Model.get(language_model_id)
        voice_model = await Model.get(voice_model_id)
        voice_id = cls._voice_id(voice_model)
        if not voice_id:
            return False

        speaker_profile = SpeakerProfile(
            name=cls.PROFILE_NAME,
            description="Ready-to-use single-host podcast profile",
            voice_model=str(voice_model.id),
            speakers=[
                {
                    "name": "SYNQ Host",
                    "voice_id": voice_id,
                    "backstory": "A clear and approachable research guide.",
                    "personality": "Concise, curious, and easy to follow.",
                }
            ],
        )
        await speaker_profile.save()

        episode_profile = EpisodeProfile(
            name=cls.PROFILE_NAME,
            description="Ready-to-use concise podcast",
            speaker_config=str(speaker_profile.id),
            outline_llm=str(language_model.id),
            transcript_llm=str(language_model.id),
            language="en-US",
            default_briefing=(
                "Create a concise educational podcast that explains the key ideas "
                "clearly and stays grounded in the provided content."
            ),
            num_segments=3,
            max_tokens=None,
        )
        try:
            await episode_profile.save()
        except Exception:
            await speaker_profile.delete()
            raise
        return True

    @classmethod
    def _voice_id(cls, voice_model: Any) -> Optional[str]:
        if voice_model.provider == "deepgram":
            return voice_model.name
        return cls.DEFAULT_VOICE_IDS.get(voice_model.provider)

