# ADR-011: Federated identities and optional local passwords

- **Status**: Accepted
- **Date**: 2026-08
- **Related**: ADR-008, ADR-010

## Context

Database accounts originally required a local password and had no stable way to attach an external identity. Google Sign-In needs to preserve existing account ownership and cookie sessions while avoiding email-only identity matching on subsequent logins.

## Decision

External identities are stored separately from accounts and keyed by provider plus the provider's stable subject. Local password hashes are optional. Google ID tokens are verified by the API against a short-lived nonce and the configured audience; the existing HttpOnly session cookie remains the application session. Confirmed Gmail and Google Workspace addresses may link automatically, while other existing addresses require the local password once.

## Alternatives considered

- Store Google subjects directly on the user record: simpler initially, but makes multiple providers and provider-specific metadata harder to model.
- Treat email as the federated identity key: convenient, but unsafe when third-party addresses change ownership and unstable when a Google email changes.
- Replace local authentication with Google: smaller surface, but removes offline and self-hosted password access.
- Use an OAuth authorization-code flow with a Client Secret: unnecessary for identity-only sign-in because no Google API access or refresh token is required.

## Consequences

- Google-only accounts can use the product without a local password and may initialize one later.
- Profile email changes remain locked until a local password exists.
- Identity callbacks must tolerate unique-index races and always resume by stable provider subject.
- Operators configure only a public Web Client ID and authorized JavaScript origins; no Client Secret is stored.
