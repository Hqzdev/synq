import json
import re
from typing import Any, Dict, List, Literal

from langchain_core.messages import HumanMessage, SystemMessage
from pydantic import BaseModel

from open_notebook.ai.provision import provision_langchain_model
from open_notebook.utils.text_utils import clean_thinking_content, extract_text_content
from open_notebook.utils.token_utils import token_count


class GeneratedSummary(BaseModel):
    title: str
    content: str
    citations: List[Dict[str, Any]]


class SummaryGenerator:
    batch_token_limit = 50000

    def _batches(self, context: str) -> List[str]:
        sections = re.split(r"(?=^## )", context, flags=re.MULTILINE)
        sections = [section.strip() for section in sections if section.strip()]
        batches: List[str] = []
        current: List[str] = []
        current_tokens = 0

        for section in sections:
            section_tokens = token_count(section)
            if current and current_tokens + section_tokens > self.batch_token_limit:
                batches.append("\n\n".join(current))
                current = []
                current_tokens = 0
            if section_tokens > self.batch_token_limit:
                words = section.split()
                chunk_size = max(1000, int(len(words) * self.batch_token_limit / section_tokens))
                for start in range(0, len(words), chunk_size):
                    if current:
                        batches.append("\n\n".join(current))
                        current = []
                        current_tokens = 0
                    batches.append(" ".join(words[start : start + chunk_size]))
                continue
            current.append(section)
            current_tokens += section_tokens

        if current:
            batches.append("\n\n".join(current))
        return batches or [context]

    async def _invoke(self, system: str, content: str, max_tokens: int) -> str:
        payload = [
            SystemMessage(content=system),
            HumanMessage(content=content),
        ]
        model = await provision_langchain_model(
            str(payload),
            None,
            "chat",
            max_tokens=max_tokens,
        )
        response = await model.ainvoke(payload)
        return clean_thinking_content(extract_text_content(response.content)).strip()

    async def generate(
        self,
        context: str,
        detail: Literal["brief", "detailed"],
        vocabulary: Literal["simple", "academic"],
        allowed_ids: List[str],
    ) -> GeneratedSummary:
        length_rule = (
            "Create a concise summary focused on essential ideas."
            if detail == "brief"
            else "Create a detailed study summary with explanations, structure, and key relationships."
        )
        language_rule = (
            "Use clear simple language and explain specialized terms."
            if vocabulary == "simple"
            else "Use precise academic language suitable for study."
        )
        evidence_system = (
            "You create evidence notes from research material. "
            f"{length_rule} {language_rule} "
            "Preserve exact material IDs and cite claims with [source:id], [note:id], or [episode:id]. "
            "Never invent an ID."
        )
        evidence = []
        for batch in self._batches(context):
            evidence.append(await self._invoke(evidence_system, batch, 6000))

        final_system = (
            "You synthesize study notes from evidence summaries. "
            f"{length_rule} {language_rule} "
            "Group distinct themes into sections. Keep exact citations. "
            "Return strict JSON with title and content fields. "
            "The content must be Markdown. Never invent citations."
        )
        final_output = await self._invoke(
            final_system,
            "\n\n---\n\n".join(evidence),
            10000 if detail == "detailed" else 5000,
        )
        match = re.search(r"\{.*\}", final_output, re.DOTALL)
        try:
            parsed = json.loads(match.group(0) if match else final_output)
            title = str(parsed.get("title") or "AI Summary").strip()
            content = str(parsed.get("content") or "").strip()
        except Exception:
            title = "AI Summary"
            content = final_output
        if not content:
            raise ValueError("The model returned an empty summary")

        allowed = set(allowed_ids)
        cited_ids = []
        for material_id in re.findall(r"\[((?:source|note|episode):[a-zA-Z0-9_-]+)(?:#[^\]]+)?\]", content):
            if material_id in allowed and material_id not in cited_ids:
                cited_ids.append(material_id)
        content = re.sub(
            r"\[((?:source|note|episode):[a-zA-Z0-9_-]+)(?:#[^\]]+)?\]",
            lambda match: match.group(0) if match.group(1) in allowed else "",
            content,
        )
        return GeneratedSummary(
            title=title[:200],
            content=content,
            citations=[{"material_id": material_id} for material_id in cited_ids],
        )
