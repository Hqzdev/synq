import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QuickSetupDialog } from './QuickSetupDialog'

const createCredential = vi.fn()
const updateCredential = vi.fn()
const setupCredential = vi.fn()

vi.mock('@/lib/hooks/use-providers', () => ({
  useProviders: () => ({
    data: [
      {
        name: 'openai',
        display_name: 'OpenAI',
        modalities: ['language'],
        env_configured: false,
      },
      {
        name: 'ollama',
        display_name: 'Ollama',
        modalities: ['language'],
        env_configured: false,
      },
    ],
    isLoading: false,
  }),
}))

vi.mock('@/lib/hooks/use-credentials', () => ({
  useCreateCredential: () => ({ mutateAsync: createCredential, isPending: false }),
  useUpdateCredential: () => ({ mutateAsync: updateCredential, isPending: false }),
  useSetupCredential: () => ({ mutateAsync: setupCredential, isPending: false }),
}))

describe('QuickSetupDialog', () => {
  beforeEach(() => {
    createCredential.mockReset()
    updateCredential.mockReset()
    setupCredential.mockReset()
  })

  it('requires an API key for OpenAI', async () => {
    render(<QuickSetupDialog open onOpenChange={vi.fn()} />)

    const setupButtons = await screen.findAllByRole('button', { name: 'simpleUi.ask.setup' })

    expect(setupButtons[setupButtons.length - 1]).toBeDisabled()
  })

  it('creates, configures, and confirms a ready provider', async () => {
    createCredential.mockResolvedValue({ id: 'credential:openai' })
    setupCredential.mockResolvedValue({
      ready: true,
      created: 2,
      existing: 0,
      assigned: {
        default_chat_model: 'model:chat',
        default_embedding_model: 'model:embedding',
      },
      missing: [],
    })

    render(<QuickSetupDialog open onOpenChange={vi.fn()} />)

    fireEvent.change(await screen.findByLabelText('models.apiKey'), {
      target: { value: 'test-key' },
    })
    const setupButtons = await screen.findAllByRole('button', { name: 'simpleUi.ask.setup' })
    fireEvent.click(setupButtons[setupButtons.length - 1])

    await waitFor(() => {
      expect(createCredential).toHaveBeenCalledWith({
        name: 'OpenAI Config',
        provider: 'openai',
        modalities: ['language'],
        api_key: 'test-key',
        base_url: undefined,
      })
      expect(setupCredential).toHaveBeenCalledWith('credential:openai')
    })

    expect(await screen.findByText('apiKeys.automaticSetupSuccess')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'simpleUi.navigation.createNotebook' })).toHaveAttribute(
      'href',
      '/notebooks'
    )
  })
})
