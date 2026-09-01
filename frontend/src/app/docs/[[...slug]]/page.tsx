import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DocsPage } from '@/components/docs/DocsPage'
import { documentationRepository } from '@/docs/catalog'

type DocumentationRouteProps = {
  params: Promise<{ slug?: string[] }>
}

export function generateStaticParams() {
  return [{ slug: [] }, ...documentationRepository.manifest.map((article) => ({ slug: [article.slug] }))]
}

export async function generateMetadata({ params }: DocumentationRouteProps): Promise<Metadata> {
  const { slug } = await params
  if (slug && slug.length > 1) return {}
  const article = documentationRepository.getArticle(slug?.[0])
  if (!article) return {}
  return { title: `${article.title} | SYNQ Developers`, description: article.description }
}

export default async function DocumentationPage({ params }: DocumentationRouteProps) {
  const { slug } = await params
  if (slug && slug.length > 1) notFound()
  const article = documentationRepository.getDocument(slug?.[0])
  if (!article) notFound()
  return (
    <DocsPage
      article={article}
      manifest={documentationRepository.manifest}
      sections={documentationRepository.sections}
      adjacent={documentationRepository.getAdjacent(article.slug)}
    />
  )
}
