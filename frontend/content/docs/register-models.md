Turn provider credentials into a deliberate catalog of language, embedding, and audio models.

## Overview

SYNQ manages AI provider access through a **credential-based system**:

1. You create a **credential** for each provider (API key + settings)
2. Credentials are **encrypted** and stored in the database
3. You **test connections** to verify credentials work
4. You **discover and register models** from each credential
5. Models are linked to credentials for direct configuration

## Accessing Credential Configuration

1. Click **Settings** in the navigation bar
2. Select **API Keys** tab
3. You'll see existing credentials and an **Add Credential** button

```
Navigation: Settings → API Keys
```

## Supported Providers

### Cloud Providers

| Provider | Required Fields | Optional Fields |
|----------|-----------------|-----------------|
| OpenAI | API Key | — |
| Anthropic | API Key | — |
| Google Gemini | API Key | — |
| Groq | API Key | — |
| Mistral | API Key | — |
| DeepSeek | API Key | — |
| xAI | API Key | — |
| OpenRouter | API Key | — |
| Voyage AI | API Key | — |
| ElevenLabs | API Key | — |

### Local/Self-Hosted

| Provider | Required Fields | Notes |
|----------|-----------------|-------|
| Ollama | Base URL | Typically `http://localhost:11434` or `http://ollama:11434` |
| oMLX | Base URL | Default `http://localhost:11435/v1` (avoids SurrealDB on 8000); API key optional |

### Enterprise

| Provider | Required Fields | Optional Fields |
|----------|-----------------|-----------------|
| Azure OpenAI | API Key, URL Base (Azure endpoint) | Service-specific endpoints (LLM, Embedding, STT, TTS) |
| OpenAI-Compatible | Base URL | API Key, Service-specific configs |
| Vertex AI | Project ID, Location, Credentials Path | — |

## Creating a Credential

```timeline
{
  "title": "Model registration lifecycle",
  "items": [
    { "label": "1", "title": "Save credential", "body": "Store the provider key or endpoint in Settings.", "status": "complete" },
    { "label": "2", "title": "Test connection", "body": "Verify authentication and network reachability.", "status": "complete" },
    { "label": "3", "title": "Discover models", "body": "Load the model identifiers exposed by the provider.", "status": "current" },
    { "label": "4", "title": "Register selection", "body": "Add only the models that should appear in SYNQ selectors.", "status": "upcoming" },
    { "label": "5", "title": "Assign defaults", "body": "Choose language, embedding, speech, and other defaults where required.", "status": "upcoming" }
  ]
}
```

### Step 1: Add Credential

1. Go to **Settings** → **API Keys**
2. Click **Add Credential**
3. Select your provider
4. Give it a descriptive name (e.g., "My OpenAI Key", "Work Anthropic")
5. Fill in the required fields (API key, base URL, etc.)
6. Click **Save**

### Step 2: Test Connection

1. On your new credential card, click **Test Connection**
2. Wait for the result:

| Result | Meaning |
|--------|---------|
| Success | Key is valid, provider accessible |
| Invalid API key | Check key format and value |
| Connection failed | Check URL, network, firewall |

### Step 3: Discover Models

1. Click **Discover Models** on the credential card
2. The system queries the provider for available models
3. Review the discovered models

### Step 4: Register Models

1. Select the models you want to use
2. Click **Register Models**
3. The models are now available throughout SYNQ

## Multi-Credential Support

Each provider can have **multiple credentials**. This is useful when:
- You have different API keys for different projects
- You want to test with different endpoints
- Multiple team members need separate credentials

### Creating Multiple Credentials

1. Click **Add Credential** again
2. Select the same provider
3. Fill in different credentials
4. Each credential can discover and register its own models

### How Models Link to Credentials

When you register models from a credential, those models are linked to that specific credential. This means:
- Each model knows which API key to use
- You can have models from different credentials for the same provider
- Deleting a credential removes its linked models

## Testing Connections

Click **Test Connection** to verify your credential:

| Result | Meaning |
|--------|---------|
| Success | Key is valid, provider accessible |
| Invalid API key | Check key format and value |
| Connection failed | Check URL, network, firewall |
| Model not available | Key valid but model access restricted |

Test uses inexpensive models (e.g., `gpt-3.5-turbo`, `claude-3-haiku`) to minimize cost.

## Prerequisites

- A running SYNQ installation with access to the relevant workspace.
- Permission to open Settings when the workflow changes credentials, models, or deployment configuration.
- A small, representative source or test request that makes the result easy to verify.

## Expected result

After completing this workflow, turn provider credentials into a deliberate catalog of language, embedding, and audio models. Confirm the result in SYNQ before applying the same change to a larger notebook or production deployment.

## Verification checklist

- Confirm the relevant service, credential, or workspace state in the SYNQ interface.
- Repeat the action with a small test input and compare it with the expected result.
- Record any changed setting before applying it to a production deployment.

## Troubleshooting

If the expected result does not appear, test one layer at a time: confirm the database, API, worker, and frontend are running; inspect the relevant service logs; then retest the credential or action with the smallest possible input. See [Troubleshooting](/docs/troubleshooting) for a complete diagnostic sequence.

## Next step

Continue with [Set default models](/docs/set-default-models) to build on this workflow.
