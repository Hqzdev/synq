# ADR-009: Compose application UI by semantic surface

- **Status**: Accepted
- **Date**: 2026-08
- **Related**: ADR-003

## Context

The Next.js interface grew around reusable cards and page-local Tailwind layouts. This kept implementation fast but made navigation, settings, empty states, and work surfaces look interchangeable, while page widths and headings drifted between routes.

## Decision

Application pages use shared layout roles for headers, content widths, settings sections, and state presentation. Borders, spacing, and typography establish grouping by default; cards are reserved for content or operations that need an independent surface. Brand gradients remain available for expressive brand moments, while routine application actions use solid semantic colors.

## Alternatives considered

- Keep styling each route independently: preserves local freedom but continues visual and responsive drift.
- Make every section a standardized card: maximizes component reuse but hides information hierarchy and creates repetitive interfaces.
- Adopt another component library: adds migration cost and a new dependency without addressing product-specific composition.

## Consequences

- New workspace routes should reuse the shared page and settings primitives before adding local layout conventions.
- Existing routes can migrate incrementally without changing data flow or API behavior.
- Designers and reviewers must decide whether content is a true surface or only a semantic section.
- Visual changes to shared primitives require checking dense workspaces, settings pages, dark mode, and narrow layouts.
