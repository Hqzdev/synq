from api.models import WorkspaceItem, WorkspaceItemConfig, WorkspaceLayout
from open_notebook.domain.notebook import Notebook


class NotebookWorkspaceService:
    @staticmethod
    def default_layout() -> WorkspaceLayout:
        return WorkspaceLayout(
            version=1,
            auto_fit=True,
            preset="custom",
            items=[
                WorkspaceItem(
                    id="default-note",
                    type="note",
                    x=0,
                    y=0,
                    w=1,
                    h=3,
                    config=WorkspaceItemConfig(),
                ),
                WorkspaceItem(
                    id="default-sources",
                    type="sources",
                    x=1,
                    y=0,
                    w=1,
                    h=1,
                    config=WorkspaceItemConfig(),
                ),
                WorkspaceItem(
                    id="default-chat",
                    type="chat",
                    x=1,
                    y=1,
                    w=1,
                    h=2,
                    config=WorkspaceItemConfig(),
                ),
            ],
        )

    @classmethod
    async def get_layout(cls, notebook_id: str) -> WorkspaceLayout:
        notebook = await Notebook.get(notebook_id)
        if not notebook.workspace_layout:
            return cls.default_layout()
        return WorkspaceLayout.model_validate(notebook.workspace_layout)

    @staticmethod
    async def update_layout(
        notebook_id: str,
        workspace_layout: WorkspaceLayout,
    ) -> WorkspaceLayout:
        notebook = await Notebook.get(notebook_id)
        notebook.workspace_layout = workspace_layout.model_dump(mode="json")
        await notebook.save()
        return workspace_layout
