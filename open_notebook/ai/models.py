from __future__ import annotations

import os
from typing import TYPE_CHECKING, Any, ClassVar, Dict, Optional, Sequence, Union

from loguru import logger
from surrealdb import RecordID

from open_notebook.authentication.context import get_owner_id
from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.domain.base import ObjectModel, ScopedRecordModel
from open_notebook.exceptions import ConfigurationError
from open_notebook.utils.url_validation import validate_url

if TYPE_CHECKING:
    from esperanto import (
        EmbeddingModel,
        LanguageModel,
        SpeechToTextModel,
        TextToSpeechModel,
    )

    ModelType = Union[
        LanguageModel, EmbeddingModel, SpeechToTextModel, TextToSpeechModel
    ]
else:
    ModelType = Any

# Config keys from Credential.to_esperanto_config() that may carry a
# user-configured URL (ollama/azure/openai_compatible/vertex).
_URL_CONFIG_KEYS = (
    "base_url",
    "endpoint",
    "endpoint_llm",
    "endpoint_embedding",
    "endpoint_stt",
    "endpoint_tts",
)


async def _revalidate_config_urls(config: dict, provider: str) -> None:
    """
    Re-validate a credential's URL fields immediately before they're used for
    a real request.

    validate_url() is also enforced when a credential is created/updated, but
    that alone leaves a DNS-rebinding TOCTOU window: a hostname that resolved
    to a public IP at save time can later be repointed to an internal/
    metadata address, and Esperanto/httpx re-resolve DNS fresh on every
    connection. Re-checking here narrows that window to "this call", instead
    of "any time after the credential was saved".
    """
    for key in _URL_CONFIG_KEYS:
        value = config.get(key)
        if value:
            try:
                await validate_url(value, provider)
            except ValueError as e:
                raise ConfigurationError(str(e)) from e


class Model(ObjectModel):
    table_name: ClassVar[str] = "model"
    nullable_fields: ClassVar[set[str]] = {"credential"}
    name: str
    provider: str
    type: str
    credential: Optional[str] = None

    @classmethod
    async def get_models_by_type(cls, model_type):
        owner_id = get_owner_id()
        owner_filter = " AND owner_id = $owner_id" if owner_id else ""
        params: Dict[str, Any] = {"model_type": model_type}
        if owner_id:
            params["owner_id"] = ensure_record_id(owner_id)
        models = await repo_query(
            f"SELECT * FROM model WHERE type=$model_type{owner_filter};", params
        )
        return [Model(**model) for model in models]

    @classmethod
    async def get_display_info_for_ids(
        cls, model_ids: Sequence[Union[str, RecordID]]
    ) -> Dict[str, Dict[str, str]]:
        """
        Batch-fetch {provider, name} display info for many model IDs in one
        query.

        Episode listing resolves the model references stored in the
        denormalized episode/speaker profile snapshots (outline_llm,
        transcript_llm, voice_model) into human-readable display fields.
        Doing that with Model.get() would cost one round trip per reference
        per episode (no connection pooling in the repository layer) - this
        collects the distinct IDs and resolves them in a single query,
        mirroring PodcastEpisode.get_job_details_for_commands().

        Unresolvable IDs (deleted models) are simply absent from the result;
        a total query failure returns an empty dict so display resolution
        degrades gracefully instead of breaking the caller.
        """
        ids = sorted({str(mid) for mid in model_ids if mid})
        grouped: Dict[str, Dict[str, str]] = {}
        if not ids:
            return grouped
        try:
            owner_id = get_owner_id()
            owner_filter = " AND owner_id = $owner_id" if owner_id else ""
            params: Dict[str, Any] = {
                "model_ids": [ensure_record_id(mid) for mid in ids]
            }
            if owner_id:
                params["owner_id"] = ensure_record_id(owner_id)
            result = await repo_query(
                "SELECT id, name, provider FROM model WHERE id IN $model_ids"
                f"{owner_filter}",
                params,
            )
        except Exception as e:
            logger.error(f"Error batch-fetching model display info: {e}")
            return grouped
        for row in result:
            grouped[str(row.get("id"))] = {
                "provider": row.get("provider", ""),
                "name": row.get("name", ""),
            }
        return grouped

    @classmethod
    async def get_by_credential(cls, credential_id: str):
        """Get all models linked to a specific credential."""
        owner_id = get_owner_id()
        owner_filter = " AND owner_id = $owner_id" if owner_id else ""
        params: Dict[str, Any] = {"cred_id": ensure_record_id(credential_id)}
        if owner_id:
            params["owner_id"] = ensure_record_id(owner_id)
        models = await repo_query(
            f"SELECT * FROM model WHERE credential=$cred_id{owner_filter};",
            params,
        )
        return [Model(**model) for model in models]

    def _prepare_save_data(self) -> Dict[str, Any]:
        data = super()._prepare_save_data()
        if data.get("credential"):
            data["credential"] = ensure_record_id(data["credential"])
        return data

    async def get_credential_obj(self):
        """Get the Credential object linked to this model, if any."""
        if not self.credential:
            return None
        from open_notebook.domain.credential import Credential

        try:
            return await Credential.get(self.credential)
        except Exception:
            logger.warning(f"Could not load credential {self.credential} for model {self.id}")
            return None


class DefaultModels(ScopedRecordModel):
    table_name: ClassVar[str] = "model_defaults"
    nullable_fields: ClassVar[set[str]] = {
        "default_chat_model",
        "default_transformation_model",
        "large_context_model",
        "default_text_to_speech_model",
        "default_speech_to_text_model",
        "default_embedding_model",
        "default_tools_model",
    }
    legacy_record_id: ClassVar[str] = "open_notebook:default_models"
    record_id: ClassVar[str] = legacy_record_id
    default_chat_model: Optional[str] = None
    default_transformation_model: Optional[str] = None
    large_context_model: Optional[str] = None
    default_text_to_speech_model: Optional[str] = None
    default_speech_to_text_model: Optional[str] = None
    # default_vision_model: Optional[str]
    default_embedding_model: Optional[str] = None
    default_tools_model: Optional[str] = None

    def _prepare_save_data(self) -> Dict[str, Any]:
        data = super()._prepare_save_data()
        for field in self.nullable_fields:
            if data.get(field):
                data[field] = ensure_record_id(data[field])
        return data



class ModelManager:
    def __init__(self):
        pass  # No caching needed

    async def get_model(self, model_id: str, **kwargs) -> Optional[ModelType]:
        """Get a model by ID. Esperanto will cache the actual model instance."""
        if not model_id:
            return None

        try:
            model: Model = await Model.get(model_id)
        except Exception:
            raise ConfigurationError(f"Model with ID {model_id} not found")

        if not model.type or model.type not in [
            "language",
            "embedding",
            "speech_to_text",
            "text_to_speech",
        ]:
            raise ConfigurationError(f"Invalid model type: {model.type}")

        # Build config from credential if linked, otherwise fall back to env vars
        config: dict = {}
        if model.credential:
            credential = await model.get_credential_obj()
            if credential:
                config = credential.to_esperanto_config()
                await _revalidate_config_urls(config, model.provider)
                logger.debug(
                    f"Using credential '{credential.name}' for model {model.name}"
                )
            else:
                logger.warning(
                    f"Model {model.id} has credential {model.credential} but it could not be loaded. "
                    f"Falling back to env vars."
                )
                # Fall back to env var provisioning
                from open_notebook.ai.key_provider import provision_provider_keys

                await provision_provider_keys(model.provider)
        else:
            # No credential linked - use env var fallback
            from open_notebook.ai.key_provider import provision_provider_keys

            await provision_provider_keys(model.provider)

        # anthropic_compatible: esperanto has no such provider name; it maps to
        # the anthropic provider with a custom base_url. Pull config from env when
        # no credential is linked. This runs BEFORE kwargs are merged so that a
        # kwarg like temperature does not make `config` truthy and suppress the
        # env-var fallback for an unlinked model.
        if model.provider == "anthropic_compatible" and not config:
            api_key = os.environ.get("ANTHROPIC_COMPATIBLE_API_KEY")
            base_url = os.environ.get("ANTHROPIC_COMPATIBLE_BASE_URL")
            if api_key:
                config["api_key"] = api_key
            if base_url:
                config["base_url"] = base_url
                # A base_url from a provisioned DB credential needs the same
                # request-time re-validation the credential-linked path gets.
                await _revalidate_config_urls(config, model.provider)

        # Merge any additional kwargs (e.g. temperature)
        config.update(kwargs)

        # Require base_url + api_key and normalize the URL for anthropic_compatible.
        if model.provider == "anthropic_compatible" and (
            not str(config.get("api_key", "")).strip()
            or not str(config.get("base_url", "")).strip()
        ):
            raise ConfigurationError(
                "Anthropic-compatible models require a base URL and API key"
            )
        if model.provider == "anthropic_compatible":
            from open_notebook.ai.connection_tester import (
                normalize_anthropic_compatible_base_url,
            )

            config["base_url"] = normalize_anthropic_compatible_base_url(
                str(config["base_url"])
            )

        # Normalize provider name: DB stores underscores but Esperanto expects hyphens
        provider = (
            "anthropic"
            if model.provider == "anthropic_compatible"
            else model.provider.replace("_", "-")
        )

        from esperanto import AIFactory

        # Create model based on type (Esperanto will cache the instance)
        if model.type == "language":
            return AIFactory.create_language(
                model_name=model.name,
                provider=provider,
                config=config,
            )
        elif model.type == "embedding":
            return AIFactory.create_embedding(
                model_name=model.name,
                provider=provider,
                config=config,
            )
        elif model.type == "speech_to_text":
            return AIFactory.create_speech_to_text(
                model_name=model.name,
                provider=provider,
                config=config,
            )
        elif model.type == "text_to_speech":
            return AIFactory.create_text_to_speech(
                model_name=model.name,
                provider=provider,
                config=config,
            )
        else:
            raise ConfigurationError(f"Invalid model type: {model.type}")

    async def get_defaults(self) -> DefaultModels:
        """Get the default models configuration from database"""
        defaults = await DefaultModels.get_instance()
        if not defaults:
            raise RuntimeError("Failed to load default models configuration")
        return defaults

    async def get_speech_to_text(self, **kwargs) -> Optional[SpeechToTextModel]:
        """Get the default speech-to-text model"""
        from esperanto import SpeechToTextModel

        defaults = await self.get_defaults()
        model_id = defaults.default_speech_to_text_model
        if not model_id:
            return None
        model = await self.get_model(model_id, **kwargs)
        assert model is None or isinstance(model, SpeechToTextModel), (
            f"Expected SpeechToTextModel but got {type(model)}"
        )
        return model

    async def get_text_to_speech(self, **kwargs) -> Optional[TextToSpeechModel]:
        """Get the default text-to-speech model"""
        from esperanto import TextToSpeechModel

        defaults = await self.get_defaults()
        model_id = defaults.default_text_to_speech_model
        if not model_id:
            return None
        model = await self.get_model(model_id, **kwargs)
        assert model is None or isinstance(model, TextToSpeechModel), (
            f"Expected TextToSpeechModel but got {type(model)}"
        )
        return model

    async def get_embedding_model(self, **kwargs) -> Optional[EmbeddingModel]:
        """Get the default embedding model"""
        from esperanto import EmbeddingModel

        defaults = await self.get_defaults()
        model_id = defaults.default_embedding_model
        if not model_id:
            return None
        model = await self.get_model(model_id, **kwargs)
        assert model is None or isinstance(model, EmbeddingModel), (
            f"Expected EmbeddingModel but got {type(model)}"
        )
        return model

    async def get_default_model(self, model_type: str, **kwargs) -> Optional[ModelType]:
        """
        Get the default model for a specific type.

        Args:
            model_type: The type of model to retrieve (e.g., 'chat', 'embedding', etc.)
            **kwargs: Additional arguments to pass to the model constructor
        """
        defaults = await self.get_defaults()
        model_id = None

        if model_type == "chat":
            model_id = defaults.default_chat_model
        elif model_type == "transformation":
            model_id = (
                defaults.default_transformation_model or defaults.default_chat_model
            )
        elif model_type == "tools":
            model_id = defaults.default_tools_model or defaults.default_chat_model
        elif model_type == "embedding":
            model_id = defaults.default_embedding_model
        elif model_type == "text_to_speech":
            model_id = defaults.default_text_to_speech_model
        elif model_type == "speech_to_text":
            model_id = defaults.default_speech_to_text_model
        elif model_type == "large_context":
            model_id = defaults.large_context_model or defaults.default_chat_model

        if not model_id:
            logger.warning(
                f"No default model configured for type '{model_type}'. "
                f"Please go to Settings → Models and set a default model."
            )
            return None

        try:
            return await self.get_model(model_id, **kwargs)
        except (ValueError, ConfigurationError) as e:
            logger.error(
                f"Failed to load default model for type '{model_type}': {e}. "
                f"The configured model_id '{model_id}' may have been deleted or misconfigured. "
                f"Please go to Settings → Models and reconfigure the default model."
            )
            return None


model_manager = ModelManager()
