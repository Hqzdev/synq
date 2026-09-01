# ADR-013: Server-owned notebook AI context, drafts, revisions, and activity

- **Status**: Accepted
- **Date**: 2026-08-31
- **Related**: [ADR-004](ADR-004-background-workers.md), [ADR-008](ADR-008-database-authentication-and-data-ownership.md), [ADR-012](ADR-012-modular-notebook-workspace.md)

## Context

Notebook chat previously accepted client-built context. That made the browser responsible for an authorization-sensitive boundary, encouraged sending entire materials to the model, and could not consistently include processed multimedia, podcast transcripts, or accepted AI notes. Generated notes also lacked a draft lifecycle, immutable history, and a shared operational record.

## Decision

The server owns all notebook context assembly. A chat session determines its notebook, and the context service catalogs only materials related to that notebook. It combines lexical and vector candidates, intersects every candidate with the notebook allowlist, and sends only selected content to the model. The deprecated chat `context` field remains accepted but is ignored.

Sources, accepted notes, and podcast episodes explicitly related to the notebook form the material catalog. Draft, trashed, unrelated, and unassigned records never enter retrieval. Extraction stores evidence segments with locators only when the extractor supplies reliable URL or time metadata.

Summary generation runs as an idempotent background command. It snapshots the current catalog, selects relevant materials, maps bounded batches, reduces the mapped output, validates citations against selected material IDs, and saves an AI note as a draft. Accepting the draft enables embedding and future retrieval.

Every AI-note mutation captures an immutable revision. Deletion is soft and restoration is revision-backed. AI operations are represented by `ai_task` records with notebook, model, materials, target, status, timing, and error information. Chat messages are intentionally excluded from this activity timeline.

Podcast episodes are related to exactly one notebook through `episode_notebook`. Legacy episodes are excluded from context until assigned.

## Consequences

- Notebook isolation is enforced independently of client behavior.
- Large collections can be summarized without silently dropping selected material or overflowing one model request.
- Drafts are editable and recoverable while remaining invisible to retrieval until accepted.
- Operators and users can inspect failures and outcomes across notebooks.
- Retrieval performs a global candidate lookup before an allowlist intersection; no candidate content reaches the model before that intersection.
- Existing podcast episodes require explicit notebook assignment.
