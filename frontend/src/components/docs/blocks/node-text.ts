import { isValidElement, type ReactNode } from 'react'

export function textFromReactNode(value: ReactNode): string {
  if (Array.isArray(value)) return value.map(textFromReactNode).join('')
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (isValidElement<{ children?: ReactNode }>(value)) return textFromReactNode(value.props.children)
  return ''
}
