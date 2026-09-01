import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { GET } from './route'

describe('GET /config', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv }
    delete process.env.API_URL
    delete process.env.NEXT_PUBLIC_API_URL
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('uses API_URL when explicitly configured', async () => {
    process.env.API_URL = 'https://api.example.com'

    const response = await GET()

    expect((await response.json()).apiUrl).toBe('https://api.example.com')
  })

  it('uses NEXT_PUBLIC_API_URL as a fallback', async () => {
    process.env.NEXT_PUBLIC_API_URL = 'https://public-api.example.com'

    const response = await GET()

    expect((await response.json()).apiUrl).toBe('https://public-api.example.com')
  })

  it('uses the same-origin API proxy by default', async () => {
    const response = await GET()

    expect((await response.json()).apiUrl).toBe('')
  })
})
