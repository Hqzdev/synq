'use client'

import { useEffect } from 'react'

export function MarketingMotion() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('[data-marketing-header]')
    const updateHeader = () => header?.setAttribute('data-compact', window.scrollY > 116 ? 'true' : 'false')
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )

    for (const element of elements) observer.observe(element)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', updateHeader)
    }
  }, [])

  return null
}
