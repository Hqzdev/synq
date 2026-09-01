from typing import Any, Dict, List, Optional, Sequence

PROVIDER_PRIORITY = (
    "openai",
    "anthropic",
    "google",
    "mistral",
    "groq",
    "deepseek",
    "xai",
    "openrouter",
    "ollama",
    "azure",
    "openai_compatible",
    "dashscope",
    "minimax",
)

MODEL_PREFERENCES: Dict[str, Dict[str, Sequence[str]]] = {
    "language": {
        "openai": ("gpt-4o", "gpt-4.1", "gpt-4", "gpt-3.5-turbo"),
        "anthropic": ("claude-sonnet-4-6", "claude-sonnet-4-5", "claude-3-5-sonnet"),
        "google": ("gemini-3.5-flash", "gemini-2.5-flash", "gemini-2.5-pro"),
        "mistral": ("mistral-small-latest", "mistral-large", "mixtral"),
        "groq": ("llama-3.3", "llama-3.1", "mixtral"),
        "deepseek": ("deepseek-chat", "deepseek-reasoner"),
        "xai": ("grok",),
        "dashscope": ("qwen-plus", "qwen-max", "qwen-turbo"),
        "minimax": ("MiniMax-M2.5", "MiniMax-M2.5-highspeed"),
    },
    "embedding": {
        "openai": ("text-embedding-3-small", "text-embedding-3-large", "text-embedding-ada-002"),
        "google": ("text-embedding-004", "text-embedding-005", "embedding-001"),
        "mistral": ("mistral-embed",),
        "ollama": ("nomic-embed-text", "mxbai-embed-large", "all-minilm"),
        "voyage": ("voyage-3-lite", "voyage-3", "voyage-code-3"),
        "cohere": ("embed-v4.0", "embed-english-v3.0", "embed-multilingual-v3.0"),
    },
    "speech_to_text": {
        "openai": ("whisper-1", "gpt-4o-mini-transcribe", "gpt-4o-transcribe"),
        "groq": ("whisper-large-v3-turbo", "whisper-large-v3"),
        "elevenlabs": ("scribe_v1",),
        "deepgram": ("nova-3", "nova-2", "whisper-large"),
        "openrouter": ("openai/whisper-1", "openai/whisper-large-v3"),
    },
    "text_to_speech": {
        "openai": ("gpt-4o-mini-tts", "tts-1", "tts-1-hd"),
        "elevenlabs": ("eleven_multilingual_v2", "eleven_turbo_v2_5"),
        "deepgram": ("aura-2-thalia-en", "aura-2-andromeda-en"),
        "openrouter": ("microsoft/mai-voice-2",),
    },
}


def select_preferred_model(
    models: List[Dict[str, Any]], model_type: str
) -> Optional[Dict[str, Any]]:
    if not models:
        return None

    models_by_provider: Dict[str, List[Dict[str, Any]]] = {}
    for model in models:
        provider = str(model.get("provider", ""))
        models_by_provider.setdefault(provider, []).append(model)

    ordered_providers = [
        provider for provider in PROVIDER_PRIORITY if provider in models_by_provider
    ]
    ordered_providers.extend(
        provider
        for provider in models_by_provider
        if provider not in ordered_providers
    )

    for provider in ordered_providers:
        provider_models = sorted(
            models_by_provider[provider], key=lambda model: str(model.get("name", ""))
        )
        preferences = MODEL_PREFERENCES.get(model_type, {}).get(provider, ())
        for preference in preferences:
            exact = next(
                (
                    model
                    for model in provider_models
                    if str(model.get("name", "")).lower() == preference.lower()
                ),
                None,
            )
            if exact:
                return exact
        for preference in preferences:
            matched = next(
                (
                    model
                    for model in provider_models
                    if preference.lower() in str(model.get("name", "")).lower()
                ),
                None,
            )
            if matched:
                return matched
        return provider_models[0]

    return None
