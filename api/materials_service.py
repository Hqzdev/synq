import asyncio
from pathlib import Path
from typing import Iterable, Literal

from api.models import MaterialListItem
from open_notebook.domain.notebook import Note, Source
from open_notebook.podcasts.models import PodcastEpisode

MaterialCategory = Literal["document", "web", "note", "audio"]
MaterialSort = Literal["updated_desc", "created_desc", "created_asc", "title_asc"]


class MaterialsService:
    audio_video_extensions = frozenset(
        {
            ".aac",
            ".aiff",
            ".avi",
            ".flac",
            ".m4a",
            ".m4v",
            ".mkv",
            ".mov",
            ".mp3",
            ".mp4",
            ".mpeg",
            ".mpg",
            ".oga",
            ".ogg",
            ".opus",
            ".wav",
            ".webm",
            ".wma",
            ".wmv",
        }
    )

    async def list_items(
        self,
        category: Literal["all", "document", "web", "note", "audio"],
        sort: MaterialSort,
    ) -> list[MaterialListItem]:
        source_task = self._source_items(category)
        note_task = self._note_items() if category in {"all", "note"} else self._empty_items()
        episode_task = self._episode_items() if category in {"all", "audio"} else self._empty_items()
        groups = await asyncio.gather(source_task, note_task, episode_task)
        return self._sort([item for group in groups for item in group], sort)

    async def _source_items(
        self,
        category: Literal["all", "document", "web", "note", "audio"],
    ) -> list[MaterialListItem]:
        sources = await Source.get_all(order_by="updated desc")
        items = [self._from_source(source) for source in sources]
        return [item for item in items if category == "all" or item.category == category]

    async def _note_items(self) -> list[MaterialListItem]:
        return [self._from_note(note) for note in await Note.get_all(order_by="updated desc")]

    async def _episode_items(self) -> list[MaterialListItem]:
        episodes = await PodcastEpisode.get_all(order_by="created desc")
        command_ids = [episode.command for episode in episodes if episode.command]
        statuses = await PodcastEpisode.get_job_details_for_commands(command_ids)
        return [self._from_episode(episode, statuses) for episode in episodes]

    async def _empty_items(self) -> list[MaterialListItem]:
        return []

    def _from_source(self, source: Source) -> MaterialListItem:
        file_path = source.asset.file_path if source.asset else None
        url = source.asset.url if source.asset else None
        extension = Path(file_path).suffix.lower() if file_path else None
        return MaterialListItem(
            id=source.id or "",
            entity_type="source",
            category=self._source_category(source),
            title=source.title or "Untitled material",
            subtitle=url or (Path(file_path).name if file_path else None),
            created=str(source.created),
            updated=str(source.updated),
            status="processing" if source.command else None,
            metadata={
                "extension": extension,
                "has_file": bool(file_path),
                "is_searchable": bool(source.full_text),
                "url": url,
            },
        )

    def _from_note(self, note: Note) -> MaterialListItem:
        content = (note.content or "").strip()
        return MaterialListItem(
            id=note.id or "",
            entity_type="note",
            category="note",
            title=note.title or "Untitled note",
            subtitle=content[:120] if content else None,
            created=str(note.created),
            updated=str(note.updated),
            metadata={"note_type": note.note_type},
        )

    def _from_episode(
        self,
        episode: PodcastEpisode,
        statuses: dict[str, dict],
    ) -> MaterialListItem:
        status = statuses.get(str(episode.command), {}).get("status") if episode.command else None
        return MaterialListItem(
            id=episode.id or "",
            entity_type="podcast_episode",
            category="audio",
            title=episode.name,
            subtitle=episode.briefing[:120] if episode.briefing else None,
            created=str(episode.created),
            updated=str(episode.updated or episode.created),
            status=status or ("completed" if episode.audio_file else None),
            metadata={
                "has_audio": bool(episode.audio_file),
                "has_transcript": bool(episode.transcript),
            },
        )

    def _source_category(self, source: Source) -> MaterialCategory:
        if source.asset and source.asset.url:
            return "web"
        if source.asset and source.asset.file_path:
            extension = Path(source.asset.file_path).suffix.lower()
            return "audio" if extension in self.audio_video_extensions else "document"
        return "note"

    def _sort(
        self,
        items: Iterable[MaterialListItem],
        sort: MaterialSort,
    ) -> list[MaterialListItem]:
        values = list(items)
        if sort == "title_asc":
            return sorted(values, key=lambda item: (item.title.casefold(), item.id))
        field = "updated" if sort == "updated_desc" else "created"
        reverse = sort != "created_asc"
        return sorted(values, key=lambda item: (getattr(item, field), item.id), reverse=reverse)
