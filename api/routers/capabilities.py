"""
Capabilities Router

Reports the runtime availability of bundled Docling and optional local Crawl4AI so the frontend can gate unavailable processing features.

The probes themselves live in open_notebook.utils.runtime_capabilities because
the source-processing graph needs the same signal (it must not pass content-core
an engine whose runtime is absent).

Endpoints:
- GET /capabilities - Availability of Docling and Crawl4AI runtimes
"""

from fastapi import APIRouter

from api.models import CapabilitiesResponse
from open_notebook.utils.runtime_capabilities import (
    crawl4ai_local_ready,
    crawl4ai_remote_configured,
    docling_available,
)

router = APIRouter(prefix="/capabilities", tags=["capabilities"])


@router.get("", response_model=CapabilitiesResponse)
async def get_capabilities():
    """Report which extraction runtimes are available in this container."""
    crawl4ai_remote = crawl4ai_remote_configured()
    crawl4ai_local = crawl4ai_local_ready()
    return CapabilitiesResponse(
        docling_available=docling_available(),
        crawl4ai_available=crawl4ai_local or crawl4ai_remote,
        crawl4ai_remote_configured=crawl4ai_remote,
    )
