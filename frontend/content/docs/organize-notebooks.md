Keep each research question scoped while reusing sources and preserving connected notes.

## The Main Layout

::::columns{count="3"}
:::column{eyebrow="Left" title="Sources"}
Select the evidence that belongs in the current context and inspect processing state.
:::
:::column{eyebrow="Center" title="Notes"}
Review saved reasoning and durable outputs without losing the notebook boundary.
:::
:::column{eyebrow="Context" title="Chat and Ask"}
Question the selected material and verify the cited source passages before saving a result.
:::
::::

## Left Panel: Sources

Your research materials live here.

### What You'll See

### Source Card Elements

- **Icon** - File type (PDF, URL, video, etc.)
- **Title** - Document name
- **Context indicator** - What AI can see:
  -  Full Content
  -  Summary Only
  -  Not in Context
- **Menu (⋮)** - Edit, transform, delete

### Add Source Button

Click to add:
- File upload (PDF, DOCX, etc.)
- Web URL
- YouTube video
- Plain text

## Middle Panel: Notes

Your insights and AI-generated content.

### What You'll See

### Note Card Elements

- **Icon** - Note type (manual  or AI )
- **Title** - Note name
- **Origin** - How it was created
- **Date** - When created

### Write Note Button

Click to:
- Create manual note
- Add your own insights
- Markdown supported

## Context Indicators

These show what AI can access:

### Token Counter

```
Context: 3 sources (12,450 tokens)
         ↑          ↑
         Sources    Approximate cost indicator
         included
```

### Per-Source Indicators

| Indicator | Meaning | AI Access |
|-----------|---------|-----------|
|  Full Content | Complete text | Everything |
|  Summary Only | AI summary | Key points only |
|  Not in Context | Excluded | Nothing |

Click any source to change its context level.

## Common Actions

### Create a Notebook

```
Notebooks page → [+ New Notebook] → Enter name → Create
```

### Add a Source

```
Inside notebook → [+ Add Source] → Choose type → Upload/paste → Wait for processing
```

### Ask a Question

```
Inside notebook → Chat panel → Type question → Enter → Read response
```

### Save AI Response

```
Get good response → Click [Save as Note] → Edit title → Save
```

### Change Context Level

```
Click source → Context dropdown → Select level → Changes apply immediately
```

### Generate Podcast

```
Podcasts tab → Select profile → Choose sources → [Generate] → Wait → Download
```

## Tips for Efficient Navigation

1. **Use keyboard** - Enter sends messages, Escape closes dialogs
2. **Context first** - Set source context before chatting
3. **Sessions** - Create new sessions for different topics
4. **Search globally** - Use Search page to find across all notebooks
5. **Models page** - Bookmark your preferred models

Now you know where everything is. Start with [Adding Sources](adding-sources.md) to begin your research!

## 1. NOTEBOOKS - The Research Container

### What Is a Notebook?

A **notebook** is a *scoped container* for a research project or topic. It's your research workspace.

Think of it like a physical notebook: everything inside is about the same topic, shares the same context, and builds toward the same goals.

### What Goes In?

- **A description** — "This notebook collects research on X topic"
- **Sources** — The raw materials you add
- **Notes** — Your insights and outputs
- **Conversation history** — Your chats and questions

### Why This Matters

**Isolation**: Each notebook is completely separate. Sources in Notebook A never appear in Notebook B. This lets you:
- Keep different research topics completely isolated
- Reuse source names across notebooks without conflicts
- Control which AI context applies to which research

**Shared Context**: All sources and notes in a notebook inherit the notebook's context. If your notebook is titled "AI Safety 2026" with description "Focusing on alignment and interpretability," that context applies to all AI interactions within that notebook.

**Parallel Projects**: You can have 10 notebooks running simultaneously. Each one is its own isolated research environment.

### Example

```
Notebook: "Customer Research - Product Launch"
Description: "User interviews and feedback for Q1 2026 launch"

→ All sources added to this notebook are about customer feedback
→ All notes generated are in that context
→ When you chat, the AI knows you're analyzing product launch feedback
→ Different from your "Market Analysis - Competitors" notebook
```

## Prerequisites

- A running SYNQ installation with access to the relevant workspace.
- Permission to open Settings when the workflow changes credentials, models, or deployment configuration.
- A small, representative source or test request that makes the result easy to verify.

## Expected result

After completing this workflow, keep each research question scoped while reusing sources and preserving connected notes. Confirm the result in SYNQ before applying the same change to a larger notebook or production deployment.

## Verification checklist

- Confirm the relevant service, credential, or workspace state in the SYNQ interface.
- Repeat the action with a small test input and compare it with the expected result.
- Record any changed setting before applying it to a production deployment.

## Troubleshooting

If the expected result does not appear, test one layer at a time: confirm the database, API, worker, and frontend are running; inspect the relevant service logs; then retest the credential or action with the smallest possible input. See [Troubleshooting](/docs/troubleshooting) for a complete diagnostic sequence.

## Next step

Continue with [Search your sources](/docs/search-your-sources) to build on this workflow.
