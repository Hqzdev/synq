import json
import re
from typing import Any, Dict, List, Literal, Optional

from langchain_core.messages import HumanMessage, SystemMessage
from pydantic import BaseModel

from open_notebook.ai.provision import provision_langchain_model
from open_notebook.database.repository import ensure_record_id, repo_query
from open_notebook.domain.notebook import Notebook, text_search, vector_search
from open_notebook.utils.text_utils import clean_thinking_content, extract_text_content


class MaterialItem(BaseModel):
    id: str
    kind: Literal["source", "note", "episode"]
    title: str
    content: str
    locator: Optional[Dict[str, Any]] = None


class NotebookContextResult(BaseModel):
    context: str
    material_ids: List[str]
    available_material_ids: List[str]


class NotebookMaterialCatalog:
    async def list(self, notebook_id: str) -> List[MaterialItem]:
        notebook = await Notebook.get(notebook_id)
        sources = await notebook.get_sources(include_full_text=True)
        notes = await notebook.get_notes(include_content=True)
        source_ids = [str(source.id) for source in sources if source.id]
        segment_rows = (
            await repo_query(
                "SELECT * FROM source_segment WHERE source IN $sources ORDER BY source, sequence",
                {"sources": [ensure_record_id(source_id) for source_id in source_ids]},
            )
            if source_ids
            else []
        )
        segments_by_source: Dict[str, List[Dict[str, Any]]] = {}
        for segment in segment_rows:
            segments_by_source.setdefault(str(segment["source"]), []).append(segment)
        items: List[MaterialItem] = []

        for source in sources:
            segments = segments_by_source.get(str(source.id), [])
            content = "\n\n".join(
                f"Evidence locator: {json.dumps(segment.get('locator'), ensure_ascii=False)}\n{segment.get('content', '')}"
                for segment in segments
            ).strip()
            if not content:
                content = str(source.full_text or "").strip()
            if not content or not source.id:
                continue
            locator: Optional[Dict[str, Any]] = None
            if source.asset and source.asset.url:
                locator = {"url": source.asset.url}
            items.append(
                MaterialItem(
                    id=str(source.id),
                    kind="source",
                    title=source.title or "Untitled source",
                    content=content,
                    locator=locator,
                )
            )

        for note in notes:
            if note.status != "accepted" or not note.id:
                continue
            content = str(note.content or "").strip()
            if not content:
                continue
            items.append(
                MaterialItem(
                    id=str(note.id),
                    kind="note",
                    title=note.title or "Untitled note",
                    content=content,
                )
            )

        episode_rows = await repo_query(
            "SELECT in AS episode FROM episode_notebook WHERE out = $notebook FETCH episode",
            {"notebook": ensure_record_id(notebook_id)},
        )
        for row in episode_rows:
            episode = row.get("episode")
            if isinstance(episode, list):
                episode = episode[0] if episode else None
            if not isinstance(episode, dict):
                continue
            episode_id = str(episode.get("id") or "")
            if not episode_id:
                continue
            transcript = episode.get("transcript") or {}
            outline = episode.get("outline") or {}
            content = "\n\n".join(
                value
                for value in (
                    json.dumps(outline, ensure_ascii=False) if outline else "",
                    json.dumps(transcript, ensure_ascii=False) if transcript else "",
                )
                if value
            ).strip()
            if not content:
                continue
            items.append(
                MaterialItem(
                    id=episode_id,
                    kind="episode",
                    title=str(episode.get("name") or "Untitled podcast"),
                    content=content,
                )
            )

        return items


class NotebookMaterialSelector:
    def _words(self, value: str) -> set[str]:
        return {
            word
            for word in re.findall(r"[\w-]+", value.lower())
            if len(word) > 2
        }

    def _lexical_ids(
        self,
        materials: List[MaterialItem],
        query: str,
        limit: int,
    ) -> List[str]:
        query_words = self._words(query)
        scored = []
        for item in materials:
            title_words = self._words(item.title)
            content_words = self._words(item.content[:12000])
            score = len(query_words & title_words) * 4 + len(query_words & content_words)
            if score:
                scored.append((score, item.id))
        scored.sort(key=lambda entry: entry[0], reverse=True)
        return [item_id for _, item_id in scored[:limit]]

    async def for_chat(
        self,
        materials: List[MaterialItem],
        query: str,
        limit: int = 12,
    ) -> List[str]:
        allowed = {item.id for item in materials}
        selected: List[str] = []

        for search in (text_search, vector_search):
            try:
                results = await search(query, limit, True, True)
            except Exception:
                continue
            for result in results or []:
                result_id = str(result.get("parent_id") or result.get("id") or "")
                if result_id in allowed and result_id not in selected:
                    selected.append(result_id)

        for item_id in self._lexical_ids(materials, query, limit):
            if item_id not in selected:
                selected.append(item_id)

        if selected:
            return selected[:limit]
        return [item.id for item in materials[: min(limit, 6)]]

    async def for_summary(self, materials: List[MaterialItem]) -> List[str]:
        if not materials:
            return []
        catalog = "\n".join(
            f"- {item.id} | {item.kind} | {item.title} | {item.content[:600].replace(chr(10), ' ')}"
            for item in materials
        )
        system = (
            "You select research materials for a thematic study summary. "
            "Review every catalog entry. Select materials that belong to coherent themes. "
            "Return strict JSON with selected_ids as an array of exact IDs. "
            "Do not invent IDs. Include all entries that contribute useful evidence."
        )
        payload = [
            SystemMessage(content=system),
            HumanMessage(content=catalog),
        ]
        try:
            model = await provision_langchain_model(
                str(payload),
                None,
                "chat",
                max_tokens=2048,
            )
            response = await model.ainvoke(payload)
            output = clean_thinking_content(extract_text_content(response.content))
            match = re.search(r"\{.*\}", output, re.DOTALL)
            parsed = json.loads(match.group(0) if match else output)
            allowed = {item.id for item in materials}
            selected = [
                str(item_id)
                for item_id in parsed.get("selected_ids", [])
                if str(item_id) in allowed
            ]
            if selected:
                return list(dict.fromkeys(selected))
        except Exception:
            pass
        return [item.id for item in materials]


class NotebookContextService:
    def __init__(
        self,
        catalog: Optional[NotebookMaterialCatalog] = None,
        selector: Optional[NotebookMaterialSelector] = None,
    ) -> None:
        self.catalog = catalog or NotebookMaterialCatalog()
        self.selector = selector or NotebookMaterialSelector()

    def _render(self, materials: List[MaterialItem], selected_ids: List[str]) -> str:
        selected = set(selected_ids)
        blocks = []
        for item in materials:
            if item.id not in selected:
                continue
            locator = f"\nLocator: {json.dumps(item.locator, ensure_ascii=False)}" if item.locator else ""
            blocks.append(
                f"## {item.kind.upper()}: {item.title}\nID: {item.id}{locator}\n\n{item.content}"
            )
        return "\n\n".join(blocks)

    async def for_chat(self, notebook_id: str, query: str) -> NotebookContextResult:
        materials = await self.catalog.list(notebook_id)
        selected_ids = await self.selector.for_chat(materials, query)
        return NotebookContextResult(
            context=self._render(materials, selected_ids),
            material_ids=selected_ids,
            available_material_ids=[item.id for item in materials],
        )

    async def for_summary(self, notebook_id: str) -> NotebookContextResult:
        materials = await self.catalog.list(notebook_id)
        selected_ids = await self.selector.for_summary(materials)
        return NotebookContextResult(
            context=self._render(materials, selected_ids),
            material_ids=selected_ids,
            available_material_ids=[item.id for item in materials],
        )
