import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ProviderInfo } from '@/lib/api/providers'
import { ProviderPickerDialog } from './ProviderPickerDialog'

const providers: ProviderInfo[] = [
  {
    name: 'openai',
    display_name: 'OpenAI',
    modalities: ['language', 'embedding'],
    docs_url: null,
    env_configured: false,
  },
  {
    name: 'anthropic',
    display_name: 'Anthropic',
    modalities: ['language'],
    docs_url: null,
    env_configured: false,
  },
]

describe('ProviderPickerDialog', () => {
  it('filters and selects an available provider', () => {
    const onOpenChange = vi.fn()
    const onSelect = vi.fn()
    render(
      <ProviderPickerDialog
        open
        onOpenChange={onOpenChange}
        providers={providers}
        onSelect={onSelect}
      />
    )

    fireEvent.change(screen.getByLabelText('common.search'), {
      target: { value: 'anth' },
    })
    expect(screen.queryByRole('button', { name: /OpenAI/ })).not.toBeInTheDocument()
    const providerButton = screen.getByRole('button', { name: /Anthropic/ })
    expect(providerButton).toHaveClass('rounded-[8px]', 'bg-card')
    fireEvent.click(providerButton)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onSelect).toHaveBeenCalledWith(providers[1])
  })
})
