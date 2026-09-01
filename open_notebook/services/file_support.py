from pathlib import Path
from typing import TYPE_CHECKING

from open_notebook.services.content_core_config import ContentCoreConfigFactory

if TYPE_CHECKING:
    from content_core import FileSupport


class FileSupportValidator:
    def __init__(self, config_factory: ContentCoreConfigFactory | None = None) -> None:
        self._config_factory = config_factory or ContentCoreConfigFactory()

    async def validate(self, file_path: str | Path) -> "FileSupport":
        from content_core import check_file_support

        config = await self._config_factory.build()
        return await check_file_support(file_path, config=config)
