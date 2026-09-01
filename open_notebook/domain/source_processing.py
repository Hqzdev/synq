from typing import Any, Dict, List, Optional

from surreal_commands import CommandInput


class SourceProcessingInput(CommandInput):
    source_id: str
    content_state: Dict[str, Any]
    notebook_ids: List[str]
    transformations: List[str]
    embed: bool
    owner_id: Optional[str] = None
