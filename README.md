<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Open Notebook connects private research sources to chat, search, notes, and podcasts through a configurable AI layer">
</p>

<p align="center">
  <a href="https://github.com/lfnovo/open-notebook/stargazers"><img src="https://img.shields.io/github/stars/lfnovo/open-notebook?style=flat-square&color=8247ff" alt="GitHub stars"></a>
  <a href="https://github.com/lfnovo/open-notebook/releases"><img src="https://img.shields.io/github/v/release/lfnovo/open-notebook?style=flat-square&color=8247ff" alt="Latest release"></a>
  <a href="https://hub.docker.com/r/lfnovo/open_notebook"><img src="https://img.shields.io/docker/pulls/lfnovo/open_notebook?style=flat-square&color=8247ff" alt="Docker pulls"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/lfnovo/open-notebook?style=flat-square&color=8247ff" alt="MIT license"></a>
</p>

<p align="center">
  <strong>A privacy-focused, self-hosted research assistant with multi-provider and fully local AI support.</strong>
</p>

<p align="center">
  <a href="https://www.open-notebook.ai">Website</a>
  ·
  <a href="./docs/0-START-HERE/index.md">Get started</a>
  ·
  <a href="./docs/3-USER-GUIDE/index.md">User guide</a>
  ·
  <a href="./docs/1-INSTALLATION/index.md">Deployment</a>
  ·
  <a href="https://discord.gg/37XJPXfz2w">Discord</a>
</p>

<p align="center">
  <sub>
    <a href="https://zdoc.app/de/lfnovo/open-notebook">Deutsch</a> ·
    <a href="https://zdoc.app/es/lfnovo/open-notebook">Español</a> ·
    <a href="https://zdoc.app/fr/lfnovo/open-notebook">Français</a> ·
    <a href="https://zdoc.app/ja/lfnovo/open-notebook">日本語</a> ·
    <a href="https://zdoc.app/ko/lfnovo/open-notebook">한국어</a> ·
    <a href="https://zdoc.app/pt/lfnovo/open-notebook">Português</a> ·
    <a href="https://zdoc.app/ru/lfnovo/open-notebook">Русский</a> ·
    <a href="https://zdoc.app/zh/lfnovo/open-notebook">中文</a>
  </sub>
</p>

## The research stack you can own

Open Notebook turns documents, websites, audio, video, and notes into a research workspace you control. It combines source-grounded chat, hybrid search, custom transformations, structured notes, and multi-speaker podcast generation behind a web interface and REST API.

The default architecture is provider-agnostic. You can use hosted models from OpenAI, Anthropic, Google, Mistral, and other providers, route through compatible endpoints, or keep inference local with Ollama or oMLX.

A fully local setup is possible, but locality depends on the providers and content-processing services you configure. When you select a hosted provider, relevant content is sent to that provider under its terms.

<p align="center">
  <img src="./docs/assets/asset_list.png" width="100%" alt="Open Notebook interface showing notebooks and research materials">
</p>

| Design goal | What it means in practice |
| --- | --- |
| Own the data path | Run the application and SurrealDB on infrastructure you control. |
| Choose the model layer | Assign different providers or local models to language, embedding, speech-to-text, and text-to-speech tasks. |
| Keep answers grounded | Select the exact sources and notes available to chat and search. |
| Extend the workflow | Add transformations, prompt templates, background commands, or integrations through the API. |
| Avoid blocking work | Source processing, embeddings, summaries, and podcasts run as asynchronous jobs. |

## System architecture

<p align="center">
  <img src="./assets/readme/architecture.svg" width="100%" alt="Open Notebook architecture with Next.js, FastAPI, an asynchronous worker, SurrealDB, and configurable AI providers">
</p>

| Layer | Technology | Responsibility | Default port |
| --- | --- | --- | ---: |
| Web application | Next.js 16, React 19, TypeScript, Tailwind CSS | Notebook UI, source management, notes, chat, podcasts, search | 8502 in Docker, 3000 in development |
| API | FastAPI, Pydantic | REST interface, validation, orchestration, authentication middleware | 5055 |
| Worker | surreal-commands | Source processing, embeddings, AI tasks, podcast generation | Internal |
| Data | SurrealDB v2 | Domain records, graph relationships, full-text indexes, vectors | 8000 |
| AI workflows | LangGraph, Esperanto | Provider-independent graphs and model provisioning | External or local endpoints |

The UI is a client of the API. Long-running operations are submitted as commands and processed outside the request cycle. Database migrations run automatically when the API starts.

### Request and job paths

| Path | Execution model | Typical operations |
| --- | --- | --- |
| Browser → Next.js → FastAPI | Synchronous request/response | CRUD, settings, model discovery, reading results |
| FastAPI → command queue → worker | Asynchronous | Source ingestion, embeddings, summaries, podcast generation |
| API or worker → SurrealDB | Async persistence and retrieval | Graph traversal, full-text search, vector search |
| API or worker → model layer | Provider-specific network or local call | Chat, extraction, embeddings, STT, TTS |

Read the full [architecture guide](./docs/7-DEVELOPMENT/architecture.md) and [development decisions](./docs/7-DEVELOPMENT/decisions/README.md).

## Source processing pipeline

<p align="center">
  <img src="./assets/readme/source-pipeline.svg" width="100%" alt="Source pipeline from files and URLs through extraction, transformation, indexing, SurrealDB, and research workflows">
</p>

1. A file, URL, text block, audio recording, or video enters the source workflow.
2. `content-core` extracts or transcribes the content into a normalized representation.
3. Configurable transformations clean the material, derive topics, or generate structured insights.
4. The worker chunks text and creates full-text and vector indexes with the selected models.
5. SurrealDB stores content, embeddings, notes, and notebook relationships.
6. Chat, Ask, search, notes, and podcast workflows retrieve only the selected context.

### Core data model

```mermaid
erDiagram
    NOTEBOOK ||--o{ REFERENCE : contains
    SOURCE ||--o{ REFERENCE : linked_to
    SOURCE ||--o{ SOURCE_EMBEDDING : indexed_as
    SOURCE ||--o{ SOURCE_INSIGHT : produces
    TRANSFORMATION ||--o{ SOURCE_INSIGHT : defines
    NOTEBOOK ||--o{ ARTIFACT : contains
    NOTE ||--o{ ARTIFACT : linked_to
    NOTEBOOK ||--o{ CHAT_SESSION : owns
```

| Entity | Purpose |
| --- | --- |
| `notebook` | Research boundary that groups sources, notes, and conversations |
| `source` | Extracted material plus metadata and processing state |
| `source_embedding` | Chunk-level vectors used for semantic retrieval |
| `note` | Human-written or AI-generated research artifact |
| `chat_session` | Conversation history scoped to notebook context |
| `transformation` | Reusable prompt-driven content operation |
| `source_insight` | Structured result produced by a transformation |
| `reference` / `artifact` | Graph relationships between notebooks and their content |

## Product workflows

| Workflow | Input | Processing | Result |
| --- | --- | --- | --- |
| Source ingestion | Files, URLs, text, audio, video | Extraction, transcription, transformations, embeddings | Searchable source linked to notebooks |
| Notebook chat | Selected sources and notes | Context assembly and provider-independent LangGraph execution | Grounded conversation |
| Ask and search | Query across research material | Full-text and vector retrieval, optional answer synthesis | Ranked evidence and cited response |
| Transformations | Source plus reusable prompt | Custom extraction or generation workflow | Structured source insight |
| Notes | Human text or AI task | Editing, revisions, acceptance state | Durable research artifact |
| Podcasts | Notebook context, episode profile, 1–4 speaker profiles | Outline, transcript, TTS, audio assembly | Downloadable multi-speaker episode |
| API automation | REST request | Same domain and service layer used by the UI | External integrations and scripted workflows |

## AI provider layer

The provider registry is the single source of truth for credentials, supported modalities, connection tests, model discovery, and frontend presentation.

<p align="center">
  <img src="./assets/readme/provider-coverage.svg" width="100%" alt="Bar chart showing modality coverage across 22 AI provider integrations and compatible endpoint types">
</p>

Counts are derived from the current [provider registry](./open_notebook/ai/provider_registry.py), not from a marketing estimate. “22 providers” includes generic OpenAI-compatible and Anthropic-compatible endpoint types.

<details>
<summary><strong>Provider and modality matrix</strong></summary>

| Provider | Language | Embedding | Speech to text | Text to speech |
| --- | :---: | :---: | :---: | :---: |
| OpenAI | Yes | Yes | Yes | Yes |
| Anthropic | Yes | No | No | No |
| Google AI | Yes | Yes | Yes | Yes |
| Groq | Yes | No | Yes | No |
| Mistral AI | Yes | Yes | Yes | Yes |
| DeepSeek | Yes | No | No | No |
| xAI | Yes | No | No | Yes |
| OpenRouter | Yes | Yes | Yes | Yes |
| DashScope | Yes | No | No | No |
| MiniMax | Yes | No | No | No |
| Novita | Yes | No | No | No |
| PayPerQ | Yes | Yes | Yes | Yes |
| Cohere | Yes | Yes | No | No |
| Voyage AI | No | Yes | No | No |
| ElevenLabs | No | No | Yes | Yes |
| Deepgram | No | No | Yes | Yes |
| Ollama | Yes | Yes | No | No |
| oMLX | Yes | Yes | No | No |
| Azure OpenAI | Yes | Yes | Yes | Yes |
| Google Vertex AI | Yes | Yes | No | Yes |
| OpenAI-compatible endpoint | Yes | Yes | Yes | Yes |
| Anthropic-compatible endpoint | Yes | No | No | No |

</details>

Each task type has its own default model assignment. A notebook can therefore use one provider for chat, another for embeddings, and another for podcast voices.

See [AI provider configuration](./docs/5-CONFIGURATION/ai-providers.md), [fully local setup](./docs/0-START-HERE/quick-start-local.md), and [oMLX on Apple Silicon](./docs/5-CONFIGURATION/omlx.md).

## Open Notebook and Google NotebookLM

Open Notebook and NotebookLM solve the same core problem—working with information grounded in selected sources—but optimize for different operating models.

<p align="center">
  <img src="./assets/readme/notebooklm-comparison.svg" width="100%" alt="Open Notebook emphasizes ownership and extensibility while NotebookLM emphasizes a managed Google experience and built-in Studio artifacts">
</p>

| Dimension | Open Notebook | Google NotebookLM |
| --- | --- | --- |
| Deployment | Self-hosted on local, server, or cloud infrastructure | Managed Google service |
| Model layer | Configurable cloud providers, local models, and compatible endpoints | Gemini model family |
| Data path | Stored in your deployment; selected external providers receive context when configured | Stored and processed by Google under the applicable personal, Workspace, or Education terms |
| Source-grounded chat | Yes, with selectable source and note context | Yes, with inline citations |
| Search | Full-text and vector search across stored research material | Notebook chat retrieval plus Fast Research and Deep Research |
| Extensibility | Source code, prompt templates, transformations, commands, REST API | Product settings, notebook instructions, Google integrations, fixed service capabilities |
| API | REST API and OpenAPI documentation included with every deployment | Google Cloud Enterprise API is available; the consumer product remains managed |
| Generated outputs | Notes, summaries, custom transformations, source insights, 1–4 speaker podcasts | Reports, mind maps, audio and video overviews, flashcards, quizzes, infographics, slide decks |
| Google Drive | Import through supported source paths | Native Drive import and synchronization |
| Fully local inference | Supported with Ollama, oMLX, and compatible local endpoints | Not available |

This is a capability comparison, not a benchmark. NotebookLM currently has a broader set of ready-made Studio artifacts and tighter Google integration. Open Notebook is designed for operators who value deployment control, provider choice, local inference, APIs, and code-level customization.

Comparison reviewed on 2026-08-31 using official Google documentation:

- [NotebookLM product overview and data handling](https://support.google.com/notebooklm/answer/16164461?hl=en)
- [Supported source types and limits](https://support.google.com/notebooklm/answer/16215270?hl=en)
- [NotebookLM plans and usage limits](https://support.google.com/notebooklm/answer/16213268?hl=en)
- [Gemini Enterprise Notebook API](https://docs.cloud.google.com/gemini/enterprise/notebooklm-enterprise/docs/api-notebooks)

## Quick start

### Requirements

- Docker Desktop or Docker Engine with Compose
- An encryption key for stored credentials
- An AI provider credential, unless you use a local runtime

### Start with Docker Compose

```bash
curl -O https://raw.githubusercontent.com/lfnovo/open-notebook/main/docker-compose.yml
```

Before starting, replace `change-me-to-a-secret-string` in `docker-compose.yml` with a strong value. This key encrypts provider credentials at rest and must remain stable across restarts.

```bash
docker compose up -d
docker compose logs -f open_notebook
```

Open:

- Web UI: [http://localhost:8502](http://localhost:8502)
- REST API documentation: [http://localhost:5055/docs](http://localhost:5055/docs)

Then open **Settings → API Keys**, add a provider credential, test the connection, discover models, and assign defaults.

The bundled SurrealDB credentials are development defaults. Keep port 8000 bound to localhost and change the database credentials before exposing the deployment to a network.

More installation paths:

- [Docker Compose guide](./docs/1-INSTALLATION/docker-compose.md)
- [Fully local AI with Ollama or LM Studio](./docs/0-START-HERE/quick-start-local.md)
- [External Ollama instance](./docs/0-START-HERE/quick-start-external-ollama.md)
- [Install from source](./docs/1-INSTALLATION/from-source.md)
- [Cloud deployment](./docs/0-START-HERE/quick-start-cloud.md)
- [Environment reference](./docs/5-CONFIGURATION/environment-reference.md)

## Development

The development stack starts from the database and moves upward:

```bash
make database
make api
make worker-start
make frontend
```

Or start all services:

```bash
make start-all
```

| Command | Purpose |
| --- | --- |
| `make status` | Show database, API, worker, and frontend status |
| `make stop-all` | Stop the local stack |
| `uv run pytest tests/` | Run backend tests |
| `ruff check . --fix` | Run Python linting |
| `uv run python -m mypy .` | Run Python type checking |
| `npm run lint` | Run frontend linting from `frontend/` |
| `npm run test` | Run frontend tests from `frontend/` |
| `npm run build` | Build the production frontend |

The worker is required for source processing, embeddings, AI summaries, and podcast generation. Without it, jobs can remain queued indefinitely.

For deeper implementation detail, read:

- [Development setup](./docs/7-DEVELOPMENT/development-setup.md)
- [Frontend architecture](./docs/7-DEVELOPMENT/frontend.md)
- [Code standards](./docs/7-DEVELOPMENT/code-standards.md)
- [Testing strategy](./docs/7-DEVELOPMENT/testing.md)
- [Change playbooks](./docs/7-DEVELOPMENT/change-playbooks.md)

## Documentation

| Area | Start here |
| --- | --- |
| Product concepts | [Core concepts](./docs/2-CORE-CONCEPTS/index.md) |
| User workflows | [User guide](./docs/3-USER-GUIDE/index.md) |
| Installation | [Installation guide](./docs/1-INSTALLATION/index.md) |
| Configuration | [Configuration guide](./docs/5-CONFIGURATION/index.md) |
| Troubleshooting | [Quick fixes](./docs/6-TROUBLESHOOTING/quick-fixes.md) |
| Architecture and decisions | [Development documentation](./docs/7-DEVELOPMENT/index.md) |
| Product direction | [Vision and principles](./VISION.md) |

## Project direction

Open Notebook is currently focused on making sources, chat, search, notes, podcasts, and provider portability work reliably across supported deployments. Future direction is tracked in [VISION.md](./VISION.md) and discussed through issues rather than promised as a fixed roadmap.

Current design horizons include multi-user foundations, a coordinated platform migration, richer generated artifacts, and agents using Open Notebook as research memory.

## Community and governance

- [Contribution guide](./CONTRIBUTING.md)
- [Code of Conduct](./CODE_OF_CONDUCT.md)
- [Security policy](./SECURITY.md)
- [GitHub Discussions](https://github.com/lfnovo/open-notebook/discussions)
- [Issue tracker](https://github.com/lfnovo/open-notebook/issues)
- [Discord community](https://discord.gg/37XJPXfz2w)

## Project activity

[![Open Notebook star history](https://api.star-history.com/svg?repos=lfnovo/open-notebook&type=date&legend=top-left)](https://www.star-history.com/#lfnovo/open-notebook&type=date&legend=top-left)

## License

Open Notebook is available under the [MIT License](./LICENSE).
