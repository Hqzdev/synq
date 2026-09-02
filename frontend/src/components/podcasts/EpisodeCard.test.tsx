import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { EpisodeCard } from './EpisodeCard'
import type { PodcastEpisode } from '@/lib/types/podcasts'

vi.mock('@/lib/api/client', () => ({ default: { get: vi.fn() } }))
vi.mock('@/lib/api/podcasts', () => ({ resolvePodcastAssetUrl: vi.fn(async () => undefined) }))

function makeEpisode(): PodcastEpisode {
  return {
    id: 'episode:1',
    name: 'Test Episode',
    episode_profile: {
      id: 'episode_profile:1',
      name: 'Interview',
      description: '',
      speaker_config: null,
      default_briefing: 'Focus on the main ideas',
      num_segments: 5,
      outline_model_provider: 'openai',
      outline_model_name: 'gpt-4o',
      transcript_model_provider: 'anthropic',
      transcript_model_name: 'claude-sonnet',
    },
    speaker_profile: {
      id: 'speaker_profile:1',
      name: 'Natural voices',
      description: '',
      voice_model_provider: 'elevenlabs',
      voice_model_name: 'eleven_turbo',
      speakers: [{ name: 'Alex', voice_id: 'voice-1', backstory: 'Researcher', personality: 'Curious' }],
    },
    briefing: 'Keep it concise',
    job_status: 'completed',
  }
}

describe('EpisodeCard simple details', () => {
  it('shows the user-facing format and speakers without technical model names', () => {
    render(
      <EpisodeCard
        episode={makeEpisode()}
        onDelete={vi.fn()}
        notebooks={[]}
        onNotebookChange={vi.fn()}
      />
    )
    fireEvent.click(screen.getByText('podcasts.details'))

    expect(screen.getAllByText('Interview').length).toBeGreaterThan(0)
    expect(screen.getByText('Alex')).toBeInTheDocument()
    expect(screen.queryByText('openai / gpt-4o')).toBeNull()
    expect(screen.queryByText('elevenlabs / eleven_turbo')).toBeNull()
    expect(screen.queryByText('voice-1')).toBeNull()
  })

  it('assigns an episode to a notebook through the SYNQ menu', () => {
    const onNotebookChange = vi.fn()

    render(
      <EpisodeCard
        episode={makeEpisode()}
        onDelete={vi.fn()}
        notebooks={[{ id: 'notebook:1', name: 'Policy review' }]}
        onNotebookChange={onNotebookChange}
      />
    )
    fireEvent.click(screen.getByRole('combobox', { name: 'podcasts.selectNotebook' }))
    fireEvent.click(screen.getByRole('option', { name: 'Policy review' }))

    expect(onNotebookChange).toHaveBeenCalledWith('episode:1', 'notebook:1')
  })
})
