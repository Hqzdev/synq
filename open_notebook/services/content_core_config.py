from typing import TYPE_CHECKING, Any

from loguru import logger

from open_notebook.domain.content_settings import ContentSettings
from open_notebook.utils.runtime_capabilities import engine_runtime_missing

if TYPE_CHECKING:
    from content_core import ContentCoreConfig


class ContentCoreConfigFactory:
    youtube_languages = [
        "en",
        "pt",
        "es",
        "de",
        "nl",
        "en-GB",
        "fr",
        "hi",
        "ja",
    ]

    async def build(self) -> "ContentCoreConfig":
        from content_core import ContentCoreConfig

        values: dict[str, Any] = {"youtube_languages": self.youtube_languages}
        await self._apply_content_settings(values)
        await self._apply_speech_to_text_model(values)
        return ContentCoreConfig(**values)

    async def _apply_content_settings(self, values: dict[str, Any]) -> None:
        try:
            settings = await ContentSettings.get_instance()
            if settings.default_content_processing_engine_url:
                values["url_engine"] = self._usable_engine(
                    settings.default_content_processing_engine_url,
                    "url",
                )
            if settings.default_content_processing_engine_doc:
                values["document_engine"] = self._usable_engine(
                    settings.default_content_processing_engine_doc,
                    "document",
                )
            if settings.docling_ocr is not None:
                values["docling_ocr"] = settings.docling_ocr
            if settings.docling_formulas is not None:
                values["docling_formulas"] = settings.docling_formulas
            if settings.docling_vision is not None:
                values["docling_vision"] = settings.docling_vision
        except Exception as error:
            logger.opt(exception=True).warning(
                f"Failed to load content settings, using defaults: {error}"
            )

    async def _apply_speech_to_text_model(self, values: dict[str, Any]) -> None:
        from open_notebook.ai.models import Model, ModelManager

        try:
            defaults = await ModelManager().get_defaults()
            if not defaults.default_speech_to_text_model:
                return
            model = await Model.get(defaults.default_speech_to_text_model)
            if not model:
                return
            values["audio_provider"] = model.provider
            values["audio_model"] = model.name
            logger.debug(f"Using speech-to-text model: {model.provider}/{model.name}")
        except Exception as error:
            logger.warning(
                f"Failed to retrieve speech-to-text model configuration: {error}"
            )

    def _usable_engine(self, engine: str, kind: str) -> str:
        missing_environment_variable = engine_runtime_missing(engine)
        if missing_environment_variable is None:
            return engine
        logger.warning(
            f"Configured {kind} engine '{engine}' is selected in Content Settings but "
            f"its runtime is not available; falling back to 'auto'. "
            f"Set {missing_environment_variable}=true to enable it."
        )
        return "auto"
