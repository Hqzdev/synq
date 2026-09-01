# ADR-012: Persist modular notebook workspaces

## Status

Accepted

## Context

The notebook page used a fixed three-column composition. Users need multiple independently configurable research surfaces that can be moved, resized, duplicated, and restored across browsers without changing the underlying notes, sources, chats, or episodes.

## Decision

Store a versioned workspace layout as a flexible object on each notebook. Expose dedicated read and write endpoints with validation for the two-column, four-row grid. Keep transient interaction history and the internal clipboard in the browser while persisting card geometry and selected object references on the notebook.

Use React-Grid-Layout for bounded pointer and touch interaction. A shared card shell owns movement, resizing, and window commands; card content remains composed from existing feature components and hooks.

## Consequences

Layouts follow the notebook across browsers and devices. Existing notebooks receive a default layout without backfill. Layout writes update the notebook record. Deleted referenced content produces an empty selector state instead of invalidating the saved layout.
