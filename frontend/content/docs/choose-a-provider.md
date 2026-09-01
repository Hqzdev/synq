Compare cloud, local, and enterprise providers by capability, privacy, cost, and setup effort.

SYNQ supports 17+ AI providers. This guide helps you **choose the right provider** for your needs.

>  **Just want to set up a provider?** Skip to the [Configuration Guide](../5-CONFIGURATION/ai-providers.md) for detailed setup instructions.

## Quick Decision: Which Provider?

### Cloud Providers (Easiest)

**OpenAI (Recommended)**
- Cost: ~$0.03-0.15 per 1K tokens
- Speed: Very fast
- Quality: Excellent
- Best for: Most users (best quality/price balance)

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#openai)

**Anthropic (Claude)**
- Cost: ~$0.80-3.00 per 1M tokens
- Speed: Fast
- Quality: Excellent
- Best for: Long context (200K tokens), reasoning, latest AI
- Advantage: Superior long-context handling

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#anthropic-claude)

**Google Gemini**
- Cost: ~$0.075-0.30 per 1K tokens
- Speed: Very fast
- Quality: Good to excellent
- Best for: Multimodal (images, audio, video)
- Advantage: Longest context (up to 2M tokens)

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#google-gemini)

**Groq (Ultra-Fast)**
- Cost: ~$0.05 per 1M tokens (cheapest)
- Speed: Ultra-fast (fastest available)
- Quality: Good
- Best for: Budget-conscious, transformations, speed-critical tasks
- Disadvantage: Limited model selection

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#groq)

**OpenRouter (100+ Models)**
- Cost: Pay-per-model (varies widely)
- Speed: Varies by model
- Quality: Varies by model
- Best for: Model comparison, testing, unified billing
- Advantage: One API key for 100+ models from different providers, plus
  text-to-speech and speech-to-text models

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#openrouter)

**DashScope (Qwen)**
- Cost: ~$0.01-0.06 per 1K tokens
- Speed: Fast
- Quality: Good
- Best for: Users in Asia, Alibaba Cloud ecosystem
- Advantage: Competitive pricing, strong multilingual support

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#dashscope-qwen)

**MiniMax**
- Cost: Varies by model
- Speed: Fast
- Quality: Good
- Best for: Long context tasks (204K tokens)
- Advantage: Very long context window

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#minimax)

**Cohere**
- Cost: Usage-based
- Speed: Fast
- Quality: Good (Command family)
- Best for: Enterprise RAG, multilingual embeddings
- Advantage: Language **and** embedding models from one key (`embed-v4.0`); reranking is not yet wired in

**Novita**
- Cost: Pay-per-model (competitive)
- Speed: Fast
- Quality: Varies by model
- Best for: Open-weight LLMs behind one OpenAI-compatible key
- Advantage: Broad open-model catalog

**PayPerQ (PPQ)**
- Cost: Pay-as-you-go across providers
- Speed: Varies by routed model
- Quality: Varies by routed model
- Best for: One key spanning language, embedding, speech-to-text and text-to-speech
- Advantage: Multi-modality OpenAI-compatible gateway (`https://api.ppq.ai/v1`)

### Local / Self-Hosted (Free)

**Ollama (Recommended for Local)**
- Cost: Free (electricity only)
- Speed: Depends on hardware (slow on CPU, fast on GPU)
- Quality: Good (open-source models)
- Setup: 10 minutes
- Best for: Privacy-first, offline use
- Privacy: 100% local, nothing leaves your machine

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#ollama-recommended-for-local)

**oMLX (Apple Silicon)**
- Cost: Free (electricity only)
- Speed: Fast on M-series GPUs (MLX)
- Quality: Good (bring-your-own MLX models)
- Setup: 10 minutes
- Best for: macOS Apple Silicon, private local inference
- Privacy: 100% local; default URL `http://localhost:11435/v1` (avoids SurrealDB on 8000)

→ [Setup Guide](../5-CONFIGURATION/omlx.md)

**LM Studio (Alternative)**
- Cost: Free (electricity only)
- Speed: Depends on hardware
- Quality: Good (same models as Ollama)
- Setup: 15 minutes (GUI interface)
- Best for: Non-technical users who prefer GUI over CLI
- Privacy: 100% local

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#lm-studio-local-alternative)

### Enterprise

**Azure OpenAI**
- Cost: Same as OpenAI (usage-based)
- Speed: Very fast
- Quality: Excellent (same models as OpenAI)
- Setup: 10 minutes (more complex)
- Best for: Enterprise, compliance (HIPAA, SOC2), VPC integration

→ [Setup Guide](../5-CONFIGURATION/ai-providers.md#azure-openai)

## Comparison Table

```datatable
{
  "title": "Provider route comparison",
  "columns": [
    { "key": "route", "label": "Route" },
    { "key": "setup", "label": "Setup" },
    { "key": "privacy", "label": "Data boundary" },
    { "key": "best", "label": "Best for" }
  ],
  "rows": [
    { "route": "OpenAI", "setup": "Low", "privacy": "Cloud", "best": "Simple managed access" },
    { "route": "Anthropic", "setup": "Low", "privacy": "Cloud", "best": "Long-form reasoning" },
    { "route": "OpenRouter", "setup": "Low", "privacy": "Cloud gateway", "best": "Many models with one credential" },
    { "route": "Ollama", "setup": "Medium", "privacy": "Local", "best": "Offline and private workflows" },
    { "route": "OpenAI-compatible", "setup": "Medium", "privacy": "Your endpoint", "best": "Custom or self-hosted inference" }
  ]
}
```

```chart
{
  "type": "radar",
  "title": "Relative deployment profile",
  "description": "A 1–5 planning aid, not a benchmark. Higher values indicate more of that characteristic.",
  "xKey": "dimension",
  "series": [
    { "key": "cloud", "label": "Managed cloud" },
    { "key": "local", "label": "Local models" }
  ],
  "data": [
    { "dimension": "Easy setup", "cloud": 5, "local": 2 },
    { "dimension": "Data locality", "cloud": 2, "local": 5 },
    { "dimension": "Model control", "cloud": 2, "local": 5 },
    { "dimension": "Offline use", "cloud": 1, "local": 5 },
    { "dimension": "Low maintenance", "cloud": 5, "local": 2 }
  ]
}
```

| Provider | Speed | Cost | Quality | Privacy | Setup | Context |
|----------|-------|------|---------|---------|-------|---------|
| **OpenAI** | Very Fast | $$ | Excellent | Low | 5 min | 128K |
| **Anthropic** | Fast | $$ | Excellent | Low | 5 min | 200K |
| **Google** | Very Fast | $$ | Good-Excellent | Low | 5 min | 2M |
| **Groq** | Ultra Fast | $ | Good | Low | 5 min | 32K |
| **OpenRouter** | Varies | Varies | Varies | Low | 5 min | Varies |
| **DashScope** | Fast | $ | Good | Low | 5 min | Varies |
| **MiniMax** | Fast | $$ | Good | Low | 5 min | 204K |
| **Cohere** | Fast | $$ | Good | Low | 5 min | 128K |
| **Novita** | Fast | $ | Varies | Low | 5 min | Varies |
| **PayPerQ (PPQ)** | Varies | Varies | Varies | Low | 5 min | Varies |
| **Ollama** | Slow-Medium | Free | Good | Max | 10 min | Varies |
| **oMLX** | Fast (MLX) | Free | Good | Max | 10 min | Varies |
| **LM Studio** | Slow-Medium | Free | Good | Max | 15 min | Varies |
| **Azure** | Very Fast | $$ | Excellent | High | 10 min | 128K |

## Choosing Your Provider

### I want the easiest setup
→ **OpenAI** — Most popular, best community support

### I have unlimited budget
→ **OpenAI** — Best quality

### I want to save money
→ **Groq** — Cheapest cloud ($0.05 per 1M tokens)

### I want privacy/offline
→ **Ollama** — Free, local, private

### I have an Apple Silicon Mac
→ **oMLX** — Free, local MLX inference ([setup](../5-CONFIGURATION/omlx.md))

### I want a GUI (not CLI)
→ **LM Studio** — Desktop app

### I'm in an enterprise
→ **Azure OpenAI** — Compliance, support

### I need long context (200K+ tokens)
→ **Anthropic** — Best long-context model

### I need multimodal (images, audio, video)
→ **Google Gemini** — Best multimodal support

### I want access to many models with one API key
→ **OpenRouter** — 100+ models, unified billing

## Ready to Set Up Your Provider?

Now that you've chosen a provider, follow the detailed setup instructions:

→ **[AI Providers Configuration Guide](../5-CONFIGURATION/ai-providers.md)**

This guide includes:
- Step-by-step setup instructions for each provider via the Settings UI
- How to add credentials, test connections, and discover models
- Model selection and recommendations
- Provider-specific troubleshooting
- Hardware requirements (for local providers)
- Cost optimization tips

## Next Steps

1. **You've chosen a provider** (from this comparison guide)
2. **Follow the setup guide**: [AI Providers Configuration](../5-CONFIGURATION/ai-providers.md)
3. **Add your credential** in Settings → API Keys
4. **Test your connection** and discover models
5. **Start using SYNQ!**

## Prerequisites

- A running SYNQ installation with access to the relevant workspace.
- Permission to open Settings when the workflow changes credentials, models, or deployment configuration.
- A small, representative source or test request that makes the result easy to verify.

## Expected result

After completing this workflow, compare cloud, local, and enterprise providers by capability, privacy, cost, and setup effort. Confirm the result in SYNQ before applying the same change to a larger notebook or production deployment.

## Verification checklist

- Confirm the relevant service, credential, or workspace state in the SYNQ interface.
- Repeat the action with a small test input and compare it with the expected result.
- Record any changed setting before applying it to a production deployment.

## Troubleshooting

If the expected result does not appear, test one layer at a time: confirm the database, API, worker, and frontend are running; inspect the relevant service logs; then retest the credential or action with the smallest possible input. See [Troubleshooting](/docs/troubleshooting) for a complete diagnostic sequence.

## Next step

Continue with [Connect OpenAI](/docs/connect-openai) to build on this workflow.
