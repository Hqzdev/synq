Understand the research workflow and the fastest path to a useful, source-grounded result.

**SYNQ** is a privacy-focused AI research assistant. Upload documents, chat with AI, generate notes, and create podcasts—all with complete control over your data.

## Choose Your Path

::::columns{count="3"}
:::column{eyebrow="Fastest" title="Run with Docker"}
Use the packaged stack when you want a working private research workspace with the fewest moving parts.
:::
:::column{eyebrow="Flexible" title="Connect your provider"}
Keep SYNQ self-hosted while using OpenAI, Anthropic, Gemini, Groq, OpenRouter, or another configured endpoint.
:::
:::column{eyebrow="Private" title="Use local models"}
Connect Ollama or an OpenAI-compatible local server when data locality and model control matter most.
:::
::::

###  I want to use OpenAI (Fastest)
**5 minutes to running.** GPT, simple setup, powerful results.

→ [OpenAI Quick Start](quick-start-openai.md)

### ️ I want to use other cloud AI (Anthropic, Google, OpenRouter, etc.)
**5 minutes to running.** Choose from 17+ AI providers.

→ [Cloud Providers Quick Start](quick-start-cloud.md)

###  I want to run locally (Ollama or LMStudio, completely private)
**5 minutes to running.** Keep everything private, on your machine. No costs.

→ [Local Quick Start](quick-start-local.md)

**Already have Ollama installed?** → [External Ollama Guide](quick-start-external-ollama.md)

## What Can You Do?

-  **Upload Content**: PDFs, web links, audio, video, text
-  **Chat with AI**: Ask questions about your documents with citations
-  **Generate Notes**: AI creates summaries and insights
- ️ **Create Podcasts**: Turn research into professional audio content
-  **Search**: Full-text and semantic search across all content
- ️ **Transform**: Extract insights, analyze themes, create summaries

## Why SYNQ?

| Feature | SYNQ | Notebook LM |
|---------|---|---|
| **Privacy** | Self-hosted, your control | Cloud, Google's servers |
| **AI Choice** | 17+ providers | Google's models only |
| **Podcast Speakers** | 1-4 customizable | 2 only |
| **Cost** | Completely free | Free (but your data) |
| **Offline** | Yes  | No |

## Prerequisites

- **Docker**: All paths use Docker (free)
- **AI Provider**: Either a cloud API key OR use free local models (Ollama)

## Start Here

### [Interface Overview](interface-overview.md)
Learn the layout before diving in. Understand the three-panel design and where everything is.

## Eight Core Features

### 1. [Adding Sources](adding-sources.md)
How to bring content into your notebook. Supports PDFs, web links, audio, video, text, and more.

**Quick links:**
- Upload a PDF or document
- Add a web link or article
- Transcribe audio or video
- Paste text directly
- Common mistakes + fixes

**Related:** [Content Processing Engines](content-processing-engines.md) — choose how documents and URLs are extracted (Docling, Firecrawl, Jina, Crawl4AI) and control OCR.

### 2. [Working with Notes](working-with-notes.md)
Creating, organizing, and using notes (both manual and AI-generated).

**Quick links:**
- Create a manual note
- Save AI responses as notes
- Apply transformations to generate insights
- Organize with tags and naming
- Use notes across your notebook

### 3. [Chat Effectively](chat-effectively.md)
Have conversations with AI about your sources. Manage context to control what AI sees.

**Quick links:**
- Start your first chat
- Select which sources go in context
- Ask effective questions
- Use follow-ups productively
- Understand citations and verify claims

### 4. [Creating Podcasts](creating-podcasts.md)
Convert your research into audio dialogue for passive consumption.

**Quick links:**
- Create your first podcast
- Choose or customize speakers
- Select TTS provider
- Generate and download
- Common audio quality fixes

### 5. [Search Effectively](search.md)
Two search modes: text-based (keyword) and vector-based (semantic). Know when to use each.

**Quick links:**
- Text search vs vector search (when to use)
- Running effective searches
- Using the Ask feature for comprehensive answers
- Saving search results as notes
- Troubleshooting poor results

### 6. [Transformations](transformations.md)
Batch-process sources with predefined templates. Extract the same insights from multiple documents.

**Quick links:**
- Built-in transformation templates
- Creating custom transformations
- Applying to single or multiple sources
- Managing transformation output

### 7. [Citations](citations.md)
Verify AI claims by tracing them back to source material. Understand the citation system.

**Quick links:**
- Reading and clicking citations
- Verifying claims against sources
- Requesting better citations
- Saving cited content as notes

### 8. [API Configuration](api-configuration.md)
Configure AI provider API keys directly through the Settings UI.

**Quick links:**
- Add API keys without editing files
- Test provider connections
- Migrate from environment variables
- Manage Azure and OpenAI-compatible providers
- Understand key storage and encryption

## Which Feature for Which Task?

```
Task: "I want to explore a topic with follow-ups"
→ Use: Chat (add sources, select context, have conversation)

Task: "I want one comprehensive answer"
→ Use: Search / Ask (system finds relevant content)

Task: "I want to extract the same info from many sources"
→ Use: Transformations (define template, apply to all)

Task: "I want summaries of all my sources"
→ Use: Transformations (with built-in summary template)

Task: "I want to share my research in audio form"
→ Use: Podcasts (create speakers, generate episode)

Task: "I want to find that quote I remember"
→ Use: Search / Text Search (keyword matching)

Task: "I'm exploring a concept without knowing exact words"
→ Use: Search / Vector Search (semantic similarity)

Task: "I need to add or change my AI provider API keys"
→ Use: Settings / API Keys (configure providers without editing files)
```

## Next Steps

1. Pick your path above ️
2. Follow the 5-minute quick start
3. Create your first notebook
4. Start uploading documents!

**Need Help?** Join our [GitHub Discussions](https://github.com/Hqzdev/synq/discussions) or see [Full Documentation](../index.md).

## Quick-Start Checklist: First 15 Minutes

**Step 1: Create a Notebook (1 min)**
- Name: Something descriptive ("Q1 Market Research", "AI Safety Papers", etc.)
- Description: 1-2 sentences about what you're researching
- This is your research container

**Step 2: Add Your First Source (3 min)**
- Pick one: PDF, web link, or text
- Follow [Adding Sources](adding-sources.md)
- Wait for processing (usually 30-60 seconds)

**Step 3: Chat About It (3 min)**
- Go to Chat
- Select your source (set context to "Full Content")
- Ask a simple question: "What are the main points?"
- See AI respond with citations

**Step 4: Save Insight as Note (2 min)**
- Good response? Click "Save as Note"
- Name it something useful ("Main points from source X")
- Now you have a captured insight

**Step 5: Explore More (6 min)**
- Add another source
- Chat about both together
- Ask a question that compares them
- Follow up with clarifying questions

**Done!** You've used the core workflow: notebook → sources → chat → notes

## Next step

Continue with [Quickstart](/docs/quickstart) to build on this workflow.
