Capture manual thinking and AI-assisted synthesis as durable, editable research material.

## What Are Notes?

Notes are your **research output** — the insights you capture from analyzing sources. They can be:

- **Manual** — You write them yourself
- **AI-Generated** — From Chat responses, Ask results, or Transformations
- **Hybrid** — AI insight + your edits and additions

Unlike sources (which never change), notes are mutable — you edit, refine, and organize them.

## Quick-Start: Create Your First Note

### Method 1: Manual Note (Write Yourself)

```
1. In your notebook, go to "Notes" section
2. Click "Create New Note"
3. Give it a title: "Key insights from source X"
4. Write your content (markdown supported)
5. Click "Save"
6. Done! Note appears in your notebook
```

### Method 2: Save from Chat

```
1. Have a Chat conversation
2. Get a good response from AI
3. Click "Save as Note" button under response
4. Give the note a title
5. Add any additional context
6. Click "Save"
7. Done! Note appears in your notebook
```

### Method 3: Apply Transformation

```
1. Go to "Transformations"
2. Select a template (or create custom)
3. Click "Apply to sources"
4. Select which sources to transform
5. Wait for processing
6. New notes automatically appear
7. Done! Each source produces one note
```

## Creating Manual Notes

### Basic Structure

```
Title: "What you're capturing"
       (Make it descriptive)

Content:
  - Main points
  - Your analysis
  - Questions raised
  - Next steps

Metadata:
  - Tags: How to categorize
  - Related sources: Which documents influenced this
  - Date: Auto-added when created
```

### Markdown Support

You can format notes with markdown:

```markdown
# Heading

## AI-Generated Notes: Three Sources

### 1. Save from Chat

```
Workflow:
  Chat → Good response → "Save as Note"
         → Edit if needed → Save

When to use:
  - AI response answers your question well
  - You want to keep the answer for reference
  - You're building a knowledge base from conversations

Quality:
  - Quality = quality of your Chat question
  - Better context = better responses = better notes
  - Ask specific questions for useful notes
```

### 2. Save from Ask

```
Workflow:
  Ask → Comprehensive answer → "Save as Note"
      → Edit if needed → Save

When to use:
  - You need a one-time comprehensive answer
  - You want to save the synthesized result
  - Building a knowledge base of comprehensive answers

Quality:
  - System automatically found relevant sources
  - Results already have citations
  - Often higher quality than Chat (more thorough)
```

### 3. Transformations (Batch Processing)

```
Workflow:
  Define transformation → Apply to sources → Notes auto-created
                      → Review & edit → Organize

Example Transformation:
  Template: "Extract: main argument, methodology, key findings"
  Apply to: 5 sources
  Result: 5 new notes with consistent structure

When to use:
  - Same extraction from many sources
  - Building structured knowledge base
  - Creating consistent summaries
```

## Organizing Notes

### Naming Conventions

**Option 1: Date-based**
```
2026-01-03 - Key points from X source
2026-01-04 - Comparison between A and B
Benefit: Easy to see what you did when
```

**Option 2: Topic-based**
```
AI Safety - Alignment approaches
AI Safety - Interpretability research
Benefit: Groups by subject matter
```

**Option 3: Type-based**
```
SUMMARY: Paper on X
QUESTION: What about Y?
INSIGHT: Connection between Z and W
Benefit: Easy to filter by type
```

**Option 4: Source-based**
```
From: Paper A - Main insights
From: Video B - Interesting implications
Benefit: Easy to trace back to sources
```

**Best practice:** Combine approaches
```
[Date] [Source] - [Topic] - [Type]
2026-01-03 - Paper A - AI Safety - Takeaways
```

### Using Tags

Tags are labels for categorization. Add them when creating notes:

```
Example tags:
  - "primary-research" (direct source analysis)
  - "background" (supporting material)
  - "methodology" (about research methods)
  - "insights" (your original thinking)
  - "questions" (open questions raised)
  - "follow-up" (needs more work)
  - "published" (ready to share/use)
```

**Benefits of tags:**
- Filter notes by tag
- Find all notes of a type
- Organize workflow (e.g., find all "follow-up" notes)

### Note Linking & References

You can reference sources within notes:

```markdown
# Analysis of Paper A

As shown in Paper A (see "main argument" section),
the authors argue that...

## Related Sources
- Paper B discusses similar approach
- Video C shows practical application
- My note on "Comparative analysis" has more
```

## Editing and Refining Notes

```diff
- The reports discuss carbon pricing.
+ ## Carbon pricing finding
+ Three reports support a phased price floor, while one warns about household cost exposure.
+ Evidence: report-a.pdf, report-c.pdf, interview-notes.md
+ Open question: which mitigation policy changes the distributional result?
```

### Improving AI-Generated Notes

```
AI Note:
  "The paper discusses machine learning"

What you might change:
  "The paper proposes a supervised learning approach
   to classification problems, using neural networks
   with attention mechanisms (see pp. 15-18)."

How to edit:
  1. Click note
  2. Click "Edit"
  3. Refine the content
  4. Click "Save"
```

### Adding Citations

```
When saving from Chat/Ask:
  - Citations auto-added
  - Shows which sources informed answer
  - You can verify by clicking

When manual notes:
  - Add manually: "From Paper A, page 15: ..."
  - Or reference: "As discussed in [source]"
```

## Best Practices

### For Manual Notes
1. **Write clearly** — Future you will appreciate it
2. **Add context** — Why this matters, not just what it says
3. **Link to sources** — You can verify later
4. **Date them** — Track your thinking over time
5. **Tag immediately** — Don't defer organization

### For AI-Generated Notes
1. **Review before saving** — Verify quality
2. **Edit for clarity** — AI might miss nuance
3. **Add your thoughts** — Make it your own
4. **Include citations** — Understand sources
5. **Organize right away** — While context is fresh

### For Organization
1. **Consistent naming** — Your future self will thank you
2. **Tag everything** — Makes filtering later much easier
3. **Link related notes** — Create knowledge network
4. **Review periodically** — Refactor as understanding evolves
5. **Archive old notes** — Keep working space clean

## Summary: Note Lifecycle

Your notes become your actual knowledge base. The more you invest in organizing them, the more valuable they become.

## Prerequisites

- A running SYNQ installation with access to the relevant workspace.
- Permission to open Settings when the workflow changes credentials, models, or deployment configuration.
- A small, representative source or test request that makes the result easy to verify.

## Expected result

After completing this workflow, capture manual thinking and AI-assisted synthesis as durable, editable research material. Confirm the result in SYNQ before applying the same change to a larger notebook or production deployment.

## Verification checklist

- Confirm the relevant service, credential, or workspace state in the SYNQ interface.
- Repeat the action with a small test input and compare it with the expected result.
- Record any changed setting before applying it to a production deployment.

## Troubleshooting

If the expected result does not appear, test one layer at a time: confirm the database, API, worker, and frontend are running; inspect the relevant service logs; then retest the credential or action with the smallest possible input. See [Troubleshooting](/docs/troubleshooting) for a complete diagnostic sequence.

## Next step

Continue with [Run transformations](/docs/run-transformations) to build on this workflow.
