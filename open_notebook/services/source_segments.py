from typing import Any, Dict, List, Optional

from content_core.common import ExtractionOutput


class SourceSegmentBuilder:
    def __init__(self, maximum_characters: int = 6000) -> None:
        self.maximum_characters = maximum_characters

    def build(
        self,
        extraction: ExtractionOutput,
        content_state: Dict[str, Any],
    ) -> List[Dict[str, Any]]:
        transcript = self._transcript(extraction)
        if transcript:
            return [segment for item in transcript if (segment := self._timed(item))]
        locator = self._source_locator(content_state)
        return [
            {"content": content, "locator": locator}
            for content in self._chunks(extraction.content or "")
        ]

    def _transcript(self, extraction: ExtractionOutput) -> List[Any]:
        metadata = getattr(extraction, "metadata", None)
        if isinstance(metadata, dict):
            value = metadata.get("transcript") or metadata.get("segments")
            return value if isinstance(value, list) else []
        value = getattr(metadata, "transcript", None)
        if value is None:
            value = getattr(metadata, "segments", None)
        return value if isinstance(value, list) else []

    def _timed(self, item: Any) -> Optional[Dict[str, Any]]:
        data = item if isinstance(item, dict) else vars(item)
        content = str(data.get("text") or data.get("content") or "").strip()
        if not content:
            return None
        locator = self._segment_locator(data)
        return {"content": content, "locator": locator}

    def _segment_locator(self, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        start = data.get("start")
        if start is not None:
            locator = {"type": "time", "start": start}
            if data.get("duration") is not None:
                locator["duration"] = data["duration"]
            return locator
        page = data.get("page") or data.get("page_number")
        if page is not None:
            return {"type": "page", "page": page}
        url = data.get("url")
        return {"type": "url", "url": url} if url else None

    def _source_locator(self, content_state: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        url = content_state.get("url")
        return {"type": "url", "url": url} if url else None

    def _chunks(self, content: str) -> List[str]:
        chunks: List[str] = []
        current = ""
        for paragraph in content.split("\n\n"):
            paragraph = paragraph.strip()
            if not paragraph:
                continue
            candidate = f"{current}\n\n{paragraph}" if current else paragraph
            if len(candidate) <= self.maximum_characters:
                current = candidate
                continue
            if current:
                chunks.append(current)
            chunks.extend(
                paragraph[index : index + self.maximum_characters]
                for index in range(0, len(paragraph), self.maximum_characters)
            )
            current = ""
        if current:
            chunks.append(current)
        return chunks
