from importlib import import_module
from typing import Any

EXPORT_MODULES = {
    "CHUNK_SIZE": "open_notebook.utils.chunking",
    "ContentType": "open_notebook.utils.chunking",
    "chunk_text": "open_notebook.utils.chunking",
    "detect_content_type": "open_notebook.utils.chunking",
    "detect_content_type_from_extension": "open_notebook.utils.chunking",
    "detect_content_type_from_heuristics": "open_notebook.utils.chunking",
    "generate_embedding": "open_notebook.utils.embedding",
    "generate_embeddings": "open_notebook.utils.embedding",
    "mean_pool_embeddings": "open_notebook.utils.embedding",
    "decrypt_value": "open_notebook.utils.encryption",
    "encrypt_value": "open_notebook.utils.encryption",
    "full_model_dump": "open_notebook.utils.model_utils",
    "clean_thinking_content": "open_notebook.utils.text_utils",
    "parse_thinking_content": "open_notebook.utils.text_utils",
    "remove_non_ascii": "open_notebook.utils.text_utils",
    "remove_non_printable": "open_notebook.utils.text_utils",
    "token_cost": "open_notebook.utils.token_utils",
    "token_count": "open_notebook.utils.token_utils",
    "compare_versions": "open_notebook.utils.version_utils",
    "get_installed_version": "open_notebook.utils.version_utils",
    "get_version_from_github": "open_notebook.utils.version_utils",
}

__all__ = list(EXPORT_MODULES)


def __getattr__(name: str) -> Any:
    module_name = EXPORT_MODULES.get(name)
    if module_name is None:
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    value = getattr(import_module(module_name), name)
    globals()[name] = value
    return value


def __dir__() -> list[str]:
    return sorted(set(globals()) | set(EXPORT_MODULES))
