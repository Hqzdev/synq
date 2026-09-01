import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MarketingPage } from './MarketingPage'
import { marketingPageByPath } from './content'

export function marketingMetadata(path: string): Metadata {
  const page = marketingPageByPath.get(path)
  if (!page) return {}
  const canonical = path ? `/${path}` : '/'
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical },
    openGraph: { title: page.title, description: page.description, type: 'website', url: canonical },
    twitter: { card: 'summary', title: page.title, description: page.description },
  }
}

export function MarketingRoute({ path }: { path: string }) {
  const page = marketingPageByPath.get(path)
  if (!page) notFound()
  return <MarketingPage page={page} />
}
