Control context, ask precise questions, and iterate toward answers that remain reviewable.

## Quick-Start: Your First Chat

```
1. Go to your notebook
2. Click "Chat"
3. Select which sources to include (context)
4. Type your question
5. Click "Send"
6. Read the response
7. Ask a follow-up (context stays same)
8. Repeat until satisfied
```

That's it! But doing it *well* requires understanding how context works.

## Context Management: The Key to Good Chat

Context controls **what the AI is allowed to see**. This is your most important control.

### The Three Levels Explained

**FULL CONTENT**
- AI sees: Complete source text
- Cost: 100 tokens per 1K tokens of source
- Best for: Detailed analysis, precise citations
- Example: "Analyze this research paper closely"

```
You set: Paper A → Full Content
AI sees: Every word of Paper A
AI can: Cite specific sentences, notice nuances
Result: Precise, detailed answers (higher cost)
```

**SUMMARY ONLY**
- AI sees: AI-generated 200-word summary (not full text)
- Cost: ~10-20% of full content cost
- Best for: Background material, reference context
- Example: "Use this for background, focus on the main paper"

```
You set: Paper B → Summary Only
AI sees: Condensed summary, key points
AI can: Reference main ideas but not details
Result: Faster, cheaper answers (loses precision)
```

**NOT IN CONTEXT**
- AI sees: Nothing
- Cost: 0 tokens
- Best for: Confidential, irrelevant, archived content
- Example: "Keep this in notebook but don't use now"

```
You set: Paper C → Not in Context
AI sees: Nothing (completely excluded)
AI can: Never reference it
Result: No cost, no privacy risk for that source
```

### Setting Context (Step by Step)

### Context Strategies

**Strategy 1: Minimalist**
- Main source: Full Content
- Everything else: Excluded
- Result: Focused, cheap, precise

```
Use when:
  - Analyzing one source deeply
  - Budget-conscious
  - Want focused answers
```

**Strategy 2: Comprehensive**
- All sources: Full Content
- Result: All context considered, expensive

```
Use when:
  - Comprehensive analysis
  - Unlimited budget
  - Want AI to see everything
```

**Strategy 3: Tiered**
- Primary sources: Full Content
- Secondary sources: Summary Only
- Background/reference: Excluded
- Result: Balanced cost/quality

```
Use when:
  - Mix of important and reference material
  - Want thorough but not expensive
  - Most common strategy
```

**Strategy 4: Privacy-First**
- Sensitive docs: Excluded
- Public research: Full Content
- Result: Never send confidential data

```
Use when:
  - Company confidential materials
  - Personal sensitive data
  - Complying with data protection
```

## Asking Effective Questions

### Good Questions vs. Poor Questions

**Poor Question**
```
"What do you think?"

Problems:
- Too vague (about what?)
- No context (what am I analyzing?)
- Can't verify answer (citing what?)

Result: Generic, shallow answer
```

**Good Question**
```
"Based on the paper's methodology section,
what are the three main limitations the authors acknowledge?
Please cite which pages mention each one."

Strengths:
- Specific about what you want
- Clear scope (methodology section)
- Asks for citations
- Requires deep reading

Result: Precise, verifiable, useful answer
```

### Question Patterns That Work

**Factual Questions**
```
"What does the paper say about X?"
"Who are the authors?"
"What year was this published?"

Result: Simple, factual answers with citations
```

**Analysis Questions**
```
"How does this approach differ from the traditional method?"
"What are the main assumptions underlying this argument?"
"Why do you think the author chose this methodology?"

Result: Deeper thinking, comparison, critique
```

**Synthesis Questions**
```
"How do these two sources approach the problem differently?"
"What's the common theme across all three papers?"
"If we combine these approaches, what would we get?"

Result: Cross-source insights, connections
```

**Actionable Questions**
```
"What are the practical implications of this research?"
"How could we apply these findings to our situation?"
"What's the next logical research direction?"

Result: Practical, forward-looking answers
```

### The SPECIFIC Formula

Good questions have:

1. **SCOPE** - What are you analyzing?
   "In this research paper..."
   "Looking at these three articles..."
   "Based on your experience..."

2. **SPECIFICITY** - Exactly what do you want?
   "...the methodology..."
   "...main findings..."
   "...recommended next steps..."

3. **CONSTRAINT** - Any limits?
   "...in 3 bullet points..."
   "...with citations to page numbers..."
   "...comparing these two approaches..."

4. **VERIFICATION** - How can you check it?
   "...with specific quotes..."
   "...cite your sources..."
   "...link to the relevant section..."

**Example:**
```
Poor: "What about transformers?"
Good: "In this research paper on machine learning,
      explain the transformer architecture in 2-3 sentences,
      then cite which page describes the attention mechanism."
```

## Follow-Up Questions (The Real Power of Chat)

Chat's strength is dialogue. You ask, get an answer, ask more.

### Building on Responses

```
First question:
"What's the main finding?"

AI: "The study shows X [citation]"

Follow-up question:
"How does that compare to Y research?"

AI: "The key difference is Z [citation]"

Next question:
"Why do you think that difference matters?"

AI: "Because it affects A, B, C [explained]"
```

## Citations and Verification

```mermaid
sequenceDiagram
  participant U as User
  participant S as SYNQ
  participant R as Retrieval
  participant M as Model
  U->>S: Ask a question
  S->>R: Search selected context
  R-->>S: Ranked passages and source IDs
  S->>M: Question plus evidence
  M-->>S: Grounded response
  S-->>U: Answer with citations
  U->>S: Open cited passage
```

Citations are how you verify that the AI's answer is accurate.

### Understanding Citations

```
AI Response with Citation:
"The paper reports a 95% accuracy rate [see page 12]"

What this means:
✓ The claim "95% accuracy rate" is from page 12
✓ You can verify by reading page 12
✓ If page 12 doesn't say that, the AI hallucinated
```

### Requesting Better Citations

```
If you get a response without citations:

Ask: "Please cite the page number for that claim"
or: "Show me where you found that information"

AI will:
- Find the citation
- Provide page numbers
- Show you the source
```

### Verification Workflow

```
1. Get answer from Chat
2. Check citation (which source? which page?)
3. Click citation link (if available)
4. See the actual text in source
5. Does it really say what AI claimed?

If YES: Great, you can use this answer
If NO: The AI hallucinated, ask for correction
```

## Troubleshooting Chat Issues

### Poor Responses

| Problem | Cause | Solution |
|---------|-------|----------|
| Generic answers | Vague question | Be specific (see question patterns) |
| Missing context | Not enough in context | Add sources or change to Full Content |
| Incorrect info | Source not in context | Add the relevant source |
| Hallucinating | Model confused | Ask for citations, verify claims |
| Shallow analysis | Wrong model | Switch to more powerful model |

### High Costs

## Summary: Chat as Conversation

Chat is fundamentally different from asking ChatGPT directly:

## Prerequisites

- A running SYNQ installation with access to the relevant workspace.
- Permission to open Settings when the workflow changes credentials, models, or deployment configuration.
- A small, representative source or test request that makes the result easy to verify.

## Expected result

After completing this workflow, control context, ask precise questions, and iterate toward answers that remain reviewable. Confirm the result in SYNQ before applying the same change to a larger notebook or production deployment.

## Next step

Continue with [Work with citations](/docs/work-with-citations) to build on this workflow.
