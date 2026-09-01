import type { MetadataRoute } from 'next'
import { marketingPages } from '@/marketing/content'

export default function sitemap(): MetadataRoute.Sitemap {
  return marketingPages.map((page) => ({ url: `/${page.path}`, changeFrequency: 'weekly', priority: page.path === '' ? 1 : .7 }))
}
