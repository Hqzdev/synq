import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceRootDirectory = process.env.SYNQ_DOC_SOURCE_ROOT ?? rootDirectory
const outputDirectory = path.join(rootDirectory, 'frontend', 'content', 'docs')

const articles = [
  { slug: 'welcome', title: 'Welcome to SYNQ', description: 'Understand the research workflow and the fastest path to a useful, source-grounded result.', next: 'quickstart', sources: [{ file: 'docs/0-START-HERE/index.md' }, { file: 'docs/3-USER-GUIDE/index.md', sections: ['Start Here', 'Eight Core Features', 'Which Feature', 'Quick-Start Checklist'] }] },
  { slug: 'quickstart', title: 'Quickstart', description: 'Install SYNQ, connect OpenAI, add a source, and ask your first grounded question.', next: 'choose-your-setup', practical: true, maxWords: 720, sources: [{ file: 'docs/0-START-HERE/quick-start-openai.md' }] },
  { slug: 'choose-your-setup', title: 'Choose your setup', description: 'Select an installation route and AI provider based on privacy, hardware, and operating needs.', next: 'install-synq', practical: true, sources: [{ file: 'docs/1-INSTALLATION/index.md' }, { file: 'docs/0-START-HERE/index.md', sections: ['Choose Your Path', 'Prerequisites'] }] },
  { slug: 'install-synq', title: 'Install SYNQ', description: 'Run the complete stack with Docker Compose and verify each required service.', next: 'create-your-workspace', practical: true, sources: [{ file: 'docs/1-INSTALLATION/docker-compose.md' }] },
  { slug: 'create-your-workspace', title: 'Create your workspace', description: 'Configure a provider, register models, create a notebook, and bring in the first source.', next: 'sources-notebooks-notes', practical: true, sources: [{ file: 'docs/0-START-HERE/quick-start-cloud.md' }, { file: 'docs/3-USER-GUIDE/interface-overview.md', sections: ['Common Actions', 'Settings Page'] }] },
  { slug: 'sources-notebooks-notes', title: 'Sources, notebooks, and notes', description: 'Learn how SYNQ separates original material, focused research spaces, and durable conclusions.', next: 'ai-context-rag', sources: [{ file: 'docs/2-CORE-CONCEPTS/notebooks-sources-notes.md' }] },
  { slug: 'ai-context-rag', title: 'AI context and RAG', description: 'See how retrieval, embeddings, and context controls ground answers in your own material.', next: 'chat-ask-transformations', sources: [{ file: 'docs/2-CORE-CONCEPTS/ai-context-rag.md' }] },
  { slug: 'chat-ask-transformations', title: 'Chat, Ask, and transformations', description: 'Choose the right interaction mode for exploration, retrieval, or repeatable processing.', next: 'choose-a-provider', sources: [{ file: 'docs/2-CORE-CONCEPTS/chat-vs-transformations.md' }] },
  { slug: 'choose-a-provider', title: 'Choose an AI provider', description: 'Compare cloud, local, and enterprise providers by capability, privacy, cost, and setup effort.', next: 'connect-openai', practical: true, sources: [{ file: 'docs/4-AI-PROVIDERS/index.md' }] },
  { slug: 'connect-openai', title: 'Connect OpenAI', description: 'Store an encrypted OpenAI credential, test access, and register models for SYNQ workflows.', next: 'connect-cloud-providers', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/api-configuration.md', sections: ['Encryption Setup', 'Creating a Credential', 'Testing Connections', 'Configuring Specific Providers', 'Troubleshooting', 'Provider-Specific Notes'] }, { file: 'docs/0-START-HERE/quick-start-openai.md', sections: ['Prerequisites', 'Configure Your OpenAI Provider', 'Using Different Models'] }] },
  { slug: 'connect-cloud-providers', title: 'Connect cloud providers', description: 'Configure supported hosted providers and decide which model families belong in the workspace.', next: 'use-local-models', practical: true, sources: [{ file: 'docs/5-CONFIGURATION/ai-providers.md', sections: ['How Provider Setup Works', 'Cloud Providers', 'Choosing Your Provider', 'Next Steps'] }] },
  { slug: 'use-local-models', title: 'Use local models', description: 'Connect Ollama to SYNQ, account for container networking, and validate local inference.', next: 'register-models', practical: true, sources: [{ file: 'docs/5-CONFIGURATION/ollama.md', sections: ['Why Choose Ollama', 'Quick Start', 'Network Configuration', 'Model Recommendations', 'Troubleshooting', 'Best Practices'] }] },
  { slug: 'register-models', title: 'Discover and register models', description: 'Turn provider credentials into a deliberate catalog of language, embedding, and audio models.', next: 'set-default-models', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/api-configuration.md', sections: ['Overview', 'Accessing Credential', 'Supported Providers', 'Creating a Credential', 'Multi-Credential', 'Testing Connections'] }] },
  { slug: 'set-default-models', title: 'Set default models', description: 'Assign registered models to chat and processing roles, then verify the active configuration.', next: 'embeddings-and-audio', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/interface-overview.md', sections: ['Models Page'] }, { file: 'docs/6-TROUBLESHOOTING/ai-chat-issues.md', sections: ['Failed to send message', 'Models not available'] }, { file: 'docs/5-CONFIGURATION/ollama.md', sections: ['Model Recommendations', 'Best Practices'] }] },
  { slug: 'embeddings-and-audio', title: 'Embeddings and audio models', description: 'Configure semantic search, speech-to-text, and text-to-speech without mixing model roles.', next: 'add-sources', practical: true, sources: [{ file: 'docs/5-CONFIGURATION/local-stt.md', headingPrefix: 'Transcription', sections: ['Why Local STT', 'Quick Start', 'Available Models', 'Troubleshooting', 'Comparison'] }, { file: 'docs/5-CONFIGURATION/local-tts.md', headingPrefix: 'Speech synthesis', sections: ['Why Local TTS', 'Quick Start', 'Available Voices', 'Troubleshooting', 'Comparison'] }] },
  { slug: 'add-sources', title: 'Add sources', description: 'Import supported files, links, text, audio, and video, then monitor processing to completion.', next: 'organize-notebooks', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/adding-sources.md', sections: ['Quick-Start', 'Supported File Types', 'What Happens', 'Step-by-Step', 'Managing Your Sources', 'Processing Status', 'Summary Checklist'] }] },
  { slug: 'organize-notebooks', title: 'Organize notebooks', description: 'Keep each research question scoped while reusing sources and preserving connected notes.', next: 'search-your-sources', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/interface-overview.md', sections: ['The Main Layout', 'Left Panel', 'Middle Panel', 'Context Indicators', 'Common Actions', 'Tips for Efficient'] }, { file: 'docs/2-CORE-CONCEPTS/notebooks-sources-notes.md', sections: ['Notebooks', 'Relationships Between', 'Practical Example'] }] },
  { slug: 'search-your-sources', title: 'Search your sources', description: 'Use exact and semantic retrieval to locate evidence before asking a broader question.', next: 'ask-with-evidence', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/search.md', sections: ['Quick-Start', 'Two Search Modes', 'Decision', 'Step-by-Step', 'Search Quality', 'Search Examples', 'Summary'] }] },
  { slug: 'ask-with-evidence', title: 'Ask with evidence', description: 'Control context, ask precise questions, and iterate toward answers that remain reviewable.', next: 'work-with-citations', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/chat-effectively.md', sections: ['Quick-Start', 'Context Management', 'Asking Effective', 'Follow-Up', 'Citations', 'Troubleshooting', 'When to Use', 'Summary'] }] },
  { slug: 'work-with-citations', title: 'Work with citations', description: 'Trace claims to source passages, inspect disagreements, and preserve an audit trail.', next: 'create-notes', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/citations.md' }] },
  { slug: 'create-notes', title: 'Create notes', description: 'Capture manual thinking and AI-assisted synthesis as durable, editable research material.', next: 'run-transformations', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/working-with-notes.md', sections: ['What Are Notes', 'Quick-Start', 'Creating Manual', 'AI-Generated', 'Organizing Notes', 'Related Sources', 'Editing', 'Best Practices', 'Summary'] }] },
  { slug: 'run-transformations', title: 'Run transformations', description: 'Apply reusable instructions to one or many sources and review the resulting notes.', next: 'create-podcasts', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/transformations.md' }] },
  { slug: 'create-podcasts', title: 'Create podcasts', description: 'Generate a source-based audio conversation and diagnose the asynchronous workflow.', next: 'secure-your-installation', practical: true, sources: [{ file: 'docs/3-USER-GUIDE/creating-podcasts.md', sections: ['Quick-Start', 'Step-by-Step', 'Understanding What Happens', 'Text-to-Speech Providers', 'Quality Troubleshooting', 'Best Practices', 'Summary'] }] },
  { slug: 'secure-your-installation', title: 'Secure your installation', description: 'Protect credentials, application access, database traffic, and externally exposed services.', next: 'back-up-and-upgrade', practical: true, sources: [{ file: 'docs/5-CONFIGURATION/security.md', sections: ['API Key Encryption', 'When to Use Password', 'Quick Setup', 'Password Requirements', 'Production Hardening', 'Security Limitations', 'Troubleshooting'] }] },
  { slug: 'back-up-and-upgrade', title: 'Back up and upgrade', description: 'Preserve data and encryption material, restore deliberately, and update the stack as one unit.', next: 'self-host-synq', practical: true, sources: [{ file: 'docs/5-CONFIGURATION/advanced.md', sections: ['Backup & Restore', 'Container Management'] }, { file: 'docs/1-INSTALLATION/docker-compose.md', sections: ['Configuration', 'Environment Variables Reference', 'Common Tasks', 'Troubleshooting', 'Production Deployment'] }] },
  { slug: 'self-host-synq', title: 'Self-host SYNQ', description: 'Place the application behind HTTPS with persistent storage and a production reverse proxy.', next: 'maintenance', practical: true, sources: [{ file: 'docs/5-CONFIGURATION/reverse-proxy.md', sections: ['Simplified Setup', 'Quick Configuration', 'Environment Variables', 'Complete Docker Compose', 'SSL Certificates', 'Troubleshooting', 'Best Practices'] }] },
  { slug: 'maintenance', title: 'Maintenance', description: 'Monitor service health, process queues, storage, logs, and recurring operational failures.', next: 'environment-reference', practical: true, sources: [{ file: 'docs/6-TROUBLESHOOTING/quick-fixes.md' }, { file: 'docs/5-CONFIGURATION/advanced.md', sections: ['Performance Tuning', 'Logging & Debugging', 'Testing Configuration'] }] },
  { slug: 'environment-reference', title: 'Environment reference', description: 'Review service, database, worker, timeout, embedding, CORS, proxy, and extraction variables.', next: 'openai-compatible', maxWords: 1250, sources: [{ file: 'docs/5-CONFIGURATION/environment-reference.md' }] },
  { slug: 'openai-compatible', title: 'OpenAI-compatible endpoints', description: 'Connect LM Studio, vLLM, or another compatible service using the Settings interface.', next: 'api-and-mcp', practical: true, sources: [{ file: 'docs/5-CONFIGURATION/openai-compatible.md', sections: ['What is OpenAI-Compatible', 'Common Compatible', 'Quick Setup', 'Configuration via Settings', 'Docker Networking', 'vLLM Setup', 'Adding Models', 'Testing Connection', 'Troubleshooting', 'Multiple Compatible'] }] },
  { slug: 'api-and-mcp', title: 'REST API and MCP', description: 'Integrate notebooks, sources, notes, search, and research tools with external clients.', next: 'architecture', maxWords: 1250, sources: [{ file: 'docs/7-DEVELOPMENT/api-reference.md', headingPrefix: 'REST API', sections: ['Quick Start', 'API Endpoints', 'Authentication', 'Common Patterns', 'Error Handling', 'Production Considerations'] }, { file: 'docs/5-CONFIGURATION/mcp-integration.md', headingPrefix: 'MCP', sections: ['What is MCP', 'Quick Setup', 'Configuration', 'What You Can Do', 'Available Tools', 'Troubleshooting'] }] },
  { slug: 'architecture', title: 'Architecture', description: 'Understand the frontend, API, worker, database, provider, and workflow boundaries in SYNQ.', next: 'troubleshooting', maxWords: 1300, sources: [{ file: 'docs/7-DEVELOPMENT/architecture.md', sections: ['High-Level Overview', 'Three-Tier Architecture', 'LangGraph Workflows', 'AI Provider Integration', 'Service Communication', 'Key Architectural Decisions', 'Important Quirks', 'Summary'] }] },
  { slug: 'troubleshooting', title: 'Troubleshooting', description: 'Diagnose the failing layer first, collect useful evidence, and recover without changing everything.', maxWords: 1250, sources: [{ file: 'docs/6-TROUBLESHOOTING/index.md', sections: ['How to Use', 'Quick Problem Map', 'Troubleshooting by Error', 'Diagnostic Checklist', 'Common Solutions'] }, { file: 'docs/6-TROUBLESHOOTING/connection-issues.md', headingPrefix: 'Connectivity', sections: ['Cannot connect', 'Connection Refused', 'Testing Connection', 'CORS Error'] }, { file: 'docs/6-TROUBLESHOOTING/ai-chat-issues.md', headingPrefix: 'AI', sections: ['Failed to send', 'Models not available', 'Chat Returns', 'API call failed'] }] },
]

class MarkdownSource {
  constructor(specification) {
    this.specification = specification
  }

  read() {
    const sourcePath = path.join(sourceRootDirectory, this.specification.file)
    const source = this.readAvailableSource(sourcePath)
    const normalized = this.normalize(source)
    const sections = this.selectSections(this.splitSections(normalized))
    return sections.map((section) => this.prefixHeading(section)).join('\n\n')
  }

  readAvailableSource(sourcePath) {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const source = fs.readFileSync(sourcePath, 'utf8')
      if (source.trim()) return source
      spawnSync('cat', [sourcePath], { stdio: 'ignore' })
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000)
    }
    throw new Error(`Source file is unavailable: ${this.specification.file}`)
  }

  normalize(source) {
    return source
      .replace(/^# .+\n+/, '')
      .replace(/Open Notebook/g, 'SYNQ')
      .replace(/OPEN NOTEBOOK/g, 'SYNQ')
      .replace(/^---\s*$/gm, '')
      .replace(/^\*\*Need help\?\*\*.+$/gm, '')
      .replace(/\x60{3}(?:(?!\x60{3})[\s\S])*?[┌└│├┬┴┐┘](?:(?!\x60{3})[\s\S])*?\x60{3}/g, '')
      .replace(/\p{Extended_Pictographic}/gu, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }

  splitSections(source) {
    const matches = [...source.matchAll(/^## .+$/gm)]
    const sections = []
    const preamble = source.slice(0, matches[0]?.index ?? source.length).trim()
    if (preamble) sections.push({ heading: '', markdown: preamble })
    matches.forEach((match, index) => {
      const start = match.index ?? 0
      const end = matches[index + 1]?.index ?? source.length
      const markdown = source.slice(start, end).trim()
      sections.push({ heading: match[0].slice(3).trim(), markdown })
    })
    return sections
  }

  selectSections(sections) {
    const selectors = this.specification.sections
    if (!selectors) return sections
    const selected = sections.filter((section) => selectors.some((selector) => section.heading.toLowerCase().includes(selector.toLowerCase())))
    if (selected.length === 0) throw new Error(`No sections matched ${this.specification.file}`)
    return selected
  }

  prefixHeading(section) {
    if (!section.heading || !this.specification.headingPrefix) return section.markdown
    return section.markdown.replace(/^## .+$/, `## ${this.specification.headingPrefix}: ${section.heading}`)
  }
}

class MarkdownLimiter {
  constructor(maxWords) {
    this.maxWords = maxWords
  }

  limit(markdown) {
    const sections = this.splitSections(markdown)
    const priority = sections.filter((section) => /troubleshoot|verification|summary|next step|checklist/i.test(section.heading))
    const regular = sections.filter((section) => !priority.includes(section))
    const priorityWords = priority.reduce((sum, section) => sum + this.wordCount(section.markdown), 0)
    const priorityBudget = Math.min(260, priorityWords)
    const regularMarkdown = regular.map((section) => section.markdown).join("\n\n")
    const regularPart = this.trim(regularMarkdown, this.maxWords - priorityBudget)
    const remaining = this.maxWords - this.wordCount(regularPart)
    const priorityMarkdown = priority.map((section) => section.markdown).join("\n\n")
    const priorityPart = this.trim(priorityMarkdown, remaining)
    return [regularPart, priorityPart].filter(Boolean).join("\n\n")
  }

  splitSections(markdown) {
    const matches = [...markdown.matchAll(/^## .+$/gm)]
    if (matches.length === 0) return [{ heading: '', markdown }]
    const sections = []
    const preamble = markdown.slice(0, matches[0].index ?? 0).trim()
    if (preamble) sections.push({ heading: '', markdown: preamble })
    matches.forEach((match, index) => {
      const start = match.index ?? 0
      const end = matches[index + 1]?.index ?? markdown.length
      sections.push({ heading: match[0].slice(3).trim(), markdown: markdown.slice(start, end).trim() })
    })
    return sections
  }

  trim(markdown, limit) {
    const blocks = this.blocks(markdown)
    const selected = []
    let words = 0
    for (const block of blocks) {
      const blockWords = this.wordCount(block)
      if (words > 0 && words + blockWords > limit && selected.some((item) => !item.startsWith('#'))) continue
      selected.push(block)
      words += blockWords
    }
    while (selected.at(-1)?.startsWith('#')) selected.pop()
    return selected.join('\n\n').trim()
  }

  blocks(markdown) {
    const blocks = []
    let current = []
    let fenced = false
    const flush = () => {
      const block = current.join('\n').trim()
      if (block) blocks.push(block)
      current = []
    }
    for (const line of markdown.split('\n')) {
      if (/^```|^~~~/.test(line.trim())) fenced = !fenced
      if (!fenced && line.trim() === '') flush()
      else current.push(line)
    }
    flush()
    return blocks
  }

  wordCount(markdown) {
    return markdown.trim().split(/\s+/).filter(Boolean).length
  }
}

class DocumentationCompiler {
  constructor(definitions) {
    this.definitions = definitions
  }

  compile() {
    fs.mkdirSync(outputDirectory, { recursive: true })
    const totals = this.definitions.map((definition) => this.write(definition))
    const totalWords = totals.reduce((sum, item) => sum + item.words, 0)
    process.stdout.write(`${totals.map((item) => `${item.slug}: ${item.words}`).join('\n')}\nTotal: ${totalWords}\n`)
  }

  write(definition) {
    const source = definition.sources.map((specification) => new MarkdownSource(specification).read()).join('\n\n')
    const limited = new MarkdownLimiter(definition.maxWords ?? 1080).limit(source)
    const practical = definition.practical ? this.practicalSections(definition, limited) : ''
    const next = definition.next ? `## Next step\n\nContinue with [${this.titleFor(definition.next)}](/docs/${definition.next}) to build on this workflow.` : ''
    const markdown = [definition.description, limited, practical, next].filter(Boolean).join('\n\n').replace(/\n{3,}/g, '\n\n').trim() + '\n'
    fs.writeFileSync(path.join(outputDirectory, `${definition.slug}.md`), markdown)
    return { slug: definition.slug, words: new MarkdownLimiter(0).wordCount(markdown) }
  }

  practicalSections(definition, markdown) {
    const sections = []
    if (!/^## Prerequisites$/im.test(markdown)) {
      sections.push('## Prerequisites\n\n- A running SYNQ installation with access to the relevant workspace.\n- Permission to open Settings when the workflow changes credentials, models, or deployment configuration.\n- A small, representative source or test request that makes the result easy to verify.')
    }
    sections.push(`## Expected result\n\nAfter completing this workflow, ${definition.description.charAt(0).toLowerCase()}${definition.description.slice(1)} Confirm the result in SYNQ before applying the same change to a larger notebook or production deployment.`)
    if (!/^## .*Verification/im.test(markdown)) {
      sections.push(`## Verification checklist\n\n- Confirm the relevant service, credential, or workspace state in the SYNQ interface.\n- Repeat the action with a small test input and compare it with the expected result.\n- Record any changed setting before applying it to a production deployment.`)
    }
    if (!/^## .*Troubleshoot/im.test(markdown)) {
      sections.push('## Troubleshooting\n\nIf the expected result does not appear, test one layer at a time: confirm the database, API, worker, and frontend are running; inspect the relevant service logs; then retest the credential or action with the smallest possible input. See [Troubleshooting](/docs/troubleshooting) for a complete diagnostic sequence.')
    }
    return sections.join('\n\n')
  }

  titleFor(slug) {
    return this.definitions.find((definition) => definition.slug === slug)?.title ?? slug
  }
}

new DocumentationCompiler(articles).compile()
