import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import WorkshopsPage from '../pages/workshops'

describe('workshop library', () => {
  test('the level filter narrows the list and keeps each number', () => {
    render(<WorkshopsPage />)
    const filter = within(screen.getByRole('group', { name: /filter by level/i }))
    expect(screen.getByText('Reinforcement Learning')).toBeInTheDocument()

    fireEvent.click(filter.getByRole('button', { name: 'Advanced' }))
    expect(filter.getByRole('button', { name: 'Advanced' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('Reinforcement Learning')).toBeNull()
    expect(screen.queryByText('01')).toBeNull()

    fireEvent.click(filter.getByRole('button', { name: 'All' }))
    expect(screen.getByText('01')).toBeInTheDocument()
  })

  test('a session with no links says so instead of showing a dead button', () => {
    render(<WorkshopsPage />)
    expect(screen.getAllByText('Slides coming soon').length).toBeGreaterThan(0)
    expect(screen.queryByRole('link', { name: /^slides/i })).toBeNull()
  })
})
