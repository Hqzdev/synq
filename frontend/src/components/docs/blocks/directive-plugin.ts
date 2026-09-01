import type { Root } from 'mdast'
import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'

type DirectiveNode = {
  name: string
  attributes?: Record<string, string>
  data?: {
    hName?: string
    hProperties?: Record<string, string>
  }
}

const directiveNames = new Set([
  'api',
  'callout',
  'column',
  'columns',
  'steps',
  'tab',
  'tabs',
])

export const remarkDocumentationDirectives: Plugin<[], Root> = () => (tree) => {
  visit(tree, (node) => {
    const directive = node as unknown as DirectiveNode
    if (!directive.name || !directiveNames.has(directive.name)) return
    const data = directive.data ?? (directive.data = {})
    data.hName = `docs-${directive.name}`
    data.hProperties = directive.attributes ?? {}
  })
}
