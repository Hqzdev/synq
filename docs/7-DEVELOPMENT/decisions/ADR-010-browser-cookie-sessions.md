# ADR-010: Browser sessions use HttpOnly cookies

- **Status**: Accepted
- **Date**: 2026-08
- **Related**: ADR-008

## Context

The browser stored session bearer tokens in localStorage and restored them through client-side state. This exposed the long-lived token to browser JavaScript and made persistent login depend on Zustand storage rather than the server-managed session.

## Decision

Browser authentication uses a persistent HttpOnly, SameSite=Lax cookie whose lifetime matches the 30-day server session. Cookie-authenticated mutations require the Open Notebook web-client header. Bearer authentication remains available for non-browser API clients, and the frontend uses the same-origin Next.js API proxy unless an API URL is explicitly configured.

## Alternatives considered

- Keep the bearer token in localStorage: simpler, but exposes the session secret to JavaScript.
- Use a browser-session cookie without Max-Age: safer than localStorage, but requires a new login whenever the browser session ends.
- Remove Bearer authentication: reduces middleware branches, but breaks API clients and integrations.

## Consequences

- Browser sessions survive restarts without exposing their token through JavaScript.
- Logout and expired-session responses must clear the cookie.
- Streaming proxies must forward cookies and the web-client header.
- Explicit cross-origin API deployments must configure credentialed CORS origins.
