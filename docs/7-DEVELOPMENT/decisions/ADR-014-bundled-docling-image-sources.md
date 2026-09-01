# ADR-014: Bundle Docling for image sources

- **Status**: Accepted
- **Date**: 2026-08
- **Supersedes**: The Docling opt-in portion of [ADR-007](ADR-007-optin-runtimes.md)

## Context

The upload interface accepts PNG, JPG, JPEG, TIFF and BMP files, but the default runtime previously rejected them because Content Core routes image extraction through Docling and Docling was installed only when an operator enabled an environment variable. This made image support appear available in the product while remaining unavailable in a standard installation.

Image sources are a core research input. Requiring deployment-level configuration for a file type exposed by the primary upload flow creates a broken default experience.

## Decision

Docling is part of the standard Open Notebook dependency set through `content-core[docling]`.

- Image sources work without an environment flag.
- JPG and JPEG are explicitly represented in the browser file picker.
- Upload preflight uses the same persisted Content Core configuration as extraction.
- Local Crawl4AI remains opt-in because it serves a separate JavaScript-rendering use case.
- The capabilities endpoint remains as a runtime integrity check so incomplete installations fail visibly.

## Consequences

- Standard installations can process JPG, JPEG, PNG, TIFF and BMP sources with OCR enabled by default.
- The Python environment and container image become substantially larger because Docling includes a machine-learning stack.
- Installation and image-build times increase, but source processing no longer depends on a first-start package download.
- Air-gapped deployments receive image support when installing from a complete Open Notebook artifact.
