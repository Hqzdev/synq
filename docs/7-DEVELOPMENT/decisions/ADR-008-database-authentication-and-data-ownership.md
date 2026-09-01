# ADR-008: Database authentication and account-owned data

- **Status**: Accepted
- **Date**: 2026-08
- **Related**: [PDR-001](PDR-001-single-user-first.md), [ADR-001](ADR-001-surrealdb.md), [ADR-004](ADR-004-background-workers.md)

## Context

Open Notebook previously used one optional operator password and treated all stored content as belonging to one installation. A public registration experience requires persistent identities, revocable sessions, and an ownership boundary that applies equally to HTTP requests and asynchronous jobs. Existing self-hosted installations must retain their content during the transition.

## Decision

Store users and opaque bearer sessions in SurrealDB. Passwords use salted scrypt hashes and raw session tokens are returned once while only SHA-256 token hashes are stored. Every user-created record carries an `owner_id`; repositories, relationships, settings, command status, search results, and background jobs enforce the active owner scope. Background command payloads carry the owner identity and restore it through a context-local scope before accessing domain models.

The first registered account is the installation owner and adopts legacy unowned content and legacy default settings. Later accounts receive independent content, model defaults, processing settings, and transformation prompts. Operator-level provider configuration remains installation-wide, and its migration endpoints require the owner role. `OPEN_NOTEBOOK_PASSWORD` is accepted only as a bootstrap credential before the first database account exists; test bypass requires the explicit `OPEN_NOTEBOOK_AUTH_DISABLED` flag.

## Alternatives considered

- Keep one shared operator password and add profile metadata only — rejected because it cannot isolate records or revoke individual sessions.
- Use browser-only credentials — rejected because refreshes, other devices, and background jobs need durable server-side identity.
- Add an external identity provider — rejected because it adds an operational dependency to the default self-hosted path.
- Leave default settings installation-wide — rejected because model and processing preferences can expose another account's credentials or behavior.

## Consequences

- Accounts can register, sign in, sign out, and retain independent workspaces across sessions.
- Existing content becomes visible to the first account without a manual migration step.
- Every new data path and worker command must propagate and enforce owner scope.
- Open registration is intentional for this deployment model; installations exposed to untrusted networks still need deployment-level access controls until invitation and account-management policies are added.
- Session cleanup, password reset, email verification, and external identity providers remain future work.
