import { NextResponse } from 'next/server'
import { documentationRepository } from '@/docs/catalog'

export const dynamic = 'force-static'

export function GET() {
  return NextResponse.json(documentationRepository.getSearchIndex(), {
    headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' },
  })
}
