import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MarketingHeader } from './MarketingChrome'

const setLanguage = vi.fn()

vi.mock('@/lib/hooks/use-translation', () => ({
  useTranslation: () => ({
    language: 'en-US',
    setLanguage,
    t: (key: string, options?: { returnObjects?: boolean }) => options?.returnObjects
      ? Array.from({ length: 6 }, (_, index) => `${key}.${index}`)
      : key,
  }),
}))

describe('MarketingHeader', () => {
  beforeEach(() => {
    setLanguage.mockReset()
  })

  it('changes the language from the header switcher', () => {
    render(<MarketingHeader />)

    const trigger = screen.getByLabelText('navigation.language: English')
    fireEvent.click(trigger)
    fireEvent.click(screen.getByText('Русский'))

    expect(setLanguage).toHaveBeenCalledWith('ru-RU')
    expect(trigger.closest('details')).not.toHaveAttribute('open')
  })
})
