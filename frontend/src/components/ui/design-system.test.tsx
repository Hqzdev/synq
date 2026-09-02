import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Button } from './button'
import { Tabs, TabsList, TabsTrigger } from './tabs'

describe('workspace design system primitives', () => {
  it('renders primary actions with neutral styling and eight-pixel corners', () => {
    render(<Button>Primary action</Button>)

    expect(screen.getByRole('button', { name: 'Primary action' })).toHaveClass(
      'bg-primary',
      'rounded-[8px]'
    )
  })

  it('uses the foreground color for active tab indicators', () => {
    render(
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
      </Tabs>
    )

    expect(screen.getByRole('tab', { name: 'One' })).toHaveClass(
      'data-[state=active]:border-foreground'
    )
  })
})
