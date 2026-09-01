# ADR 023: Unified materials feed

## Status

Accepted

## Context

The workspace presents sources, notebook notes, and podcast episodes as materials. Fetching and merging these entities only in the browser made sorting, pagination, and owner isolation inconsistent.

## Decision

Provide a read-only `GET /materials` endpoint that normalizes the three existing entity types into one response. Domain `get_all` methods remain the ownership boundary. The service sorts the complete normalized result before applying pagination. Existing source, note, and podcast endpoints remain unchanged.

Audio and video uploads are classified through one extension set. Text sources appear with notes, while URL sources remain web pages. No new persisted entity or migration is introduced.

## Consequences

The frontend receives stable filtering, sorting, and pagination without duplicating classification logic. The endpoint performs bounded in-memory merging; the maximum page size is 100 and the implementation can move to a database projection if workspace scale requires it later.
