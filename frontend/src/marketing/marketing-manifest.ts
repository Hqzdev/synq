export const marketingAssets = {
  github: '/marketing/flox/github.1pv1w593eqpw6.svg',
  linkedin: '/marketing/flox/linkedin.3ebkm9-zcqu3d.svg',
  mastodon: '/marketing/flox/mastodon.39dikcrf8308j.svg',
  slack: '/marketing/flox/slack.215n66ggxkpjt.svg',
  twitter: '/marketing/flox/twitter.0hocuodgys-20.svg',
  youtube: '/marketing/flox/youtube.1ngnqpx3-5kz0.svg',
  brands: {
    nvidia: '/marketing/flox/nvidia.svg',
    deShaw: '/marketing/flox/de_shaw.svg',
    resolve: '/marketing/flox/resolve.svg',
    fellow: '/marketing/flox/fellow.svg',
    posthog: '/marketing/flox/posthog.svg',
    microsoft: '/marketing/flox/microsoft.svg',
    coreweave: '/marketing/flox/coreweave.svg',
    detaso: '/marketing/flox/detaso.png',
    neo4j: '/marketing/flox/neo4j.svg',
    arcesium: '/marketing/flox/arcesium.svg',
  },
  avatars: {
    justin: '/marketing/flox/justin-cormack.2g-62gz6aeoc9.webp',
    guy: '/marketing/flox/guy-podjarny.15sz8kzi7n7y4.webp',
    adam: '/marketing/flox/adam-gross.0inycyh_o4vr7.webp',
    luke: '/marketing/flox/luke-rewega.3i-g4wy2f0t40.webp',
    britt: '/marketing/flox/britt-gresham.1bjrupokcdre0.webp',
    eric: '/marketing/flox/eric-t.36pqi1iw62td3.webp',
  },
} as const

export const marketingLinks = {
  home: '/',
  features: ['/product/sources', '/product/notebooks', '/product/chat', '/product/search', '/product/transformations', '/product/podcasts'],
  useCases: ['/how-it-works', '/compare/notebooklm'],
  resources: ['/docs', '/open-source', '/community', '/developers/api', '/faq'],
  pricing: '/self-hosting',
  company: ['/community', '/privacy'],
  signIn: '/login',
  getStarted: '/install',
  demo: '/how-it-works',
  github: 'https://github.com/lfnovo/open-notebook',
  docs: '/docs',
  chatgpt: 'https://chatgpt.com/?q=How%20can%20SYNQ%20help%20me%20research%20privately%20with%20my%20own%20sources%20and%20AI%20models%3F',
  claude: 'https://claude.ai/new?q=How%20can%20SYNQ%20help%20me%20research%20privately%20with%20my%20own%20sources%20and%20AI%20models%3F',
  perplexity: 'https://www.perplexity.ai/?q=How%20can%20SYNQ%20help%20me%20research%20privately%20with%20my%20own%20sources%20and%20AI%20models%3F',
} as const

export type HomeSection =
  | { type: 'hero' }
  | { type: 'logoGrid' }
  | { type: 'comparison' }
  | { type: 'manifestGraph' }
  | { type: 'pipeline' }
  | { type: 'supplyChain' }
  | { type: 'enterprise' }
  | { type: 'socialProof' }
  | { type: 'agentCta' }

export const homeSections = [
  { type: 'hero' },
  { type: 'logoGrid' },
  { type: 'comparison' },
  { type: 'manifestGraph' },
  { type: 'pipeline' },
  { type: 'supplyChain' },
  { type: 'enterprise' },
  { type: 'socialProof' },
  { type: 'agentCta' },
] satisfies HomeSection[]
