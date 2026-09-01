from typing import Literal

from fastapi import APIRouter, Query

from api.materials_service import MaterialsService
from api.models import MaterialListPage

router = APIRouter()


@router.get("/materials", response_model=MaterialListPage)
async def get_materials(
    category: Literal["all", "document", "web", "note", "audio"] = "all",
    sort: Literal["updated_desc", "created_desc", "created_asc", "title_asc"] = "updated_desc",
    limit: int = Query(30, ge=1, le=100),
    offset: int = Query(0, ge=0),
) -> MaterialListPage:
    items = await MaterialsService().list_items(category, sort)
    page_items = items[offset : offset + limit]
    next_offset = offset + len(page_items)
    return MaterialListPage(
        items=page_items,
        total=len(items),
        next_offset=next_offset if next_offset < len(items) else None,
    )
