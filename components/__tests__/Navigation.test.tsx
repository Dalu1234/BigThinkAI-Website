import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import Navigation from '../Navigation'
import { LINKS } from '../../src/content/club'

let mockPath = '/'
jest.mock('next/router', () => ({ useRouter: () => ({ pathname: mockPath }) }))

describe('Navigation', () => {
  beforeEach(() => {
    mockPath = '/'
  })

  test('links to every page and to Discord', () => {
    render(<Navigation />)
    const expected: [RegExp, string][] = [
      [/^projects$/i, '/projects'],
      [/^events$/i, '/events'],
      [/^workshops$/i, '/workshops'],
      [/^partners$/i, '/#partners'],
      [/join our discord/i, LINKS.discord],
    ]
    for (const [name, href] of expected) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })

  test('marks the section you are in, including on a project page', () => {
    mockPath = '/projects/[slug]'
    render(<Navigation />)
    expect(screen.getByRole('link', { name: /^projects$/i })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /^events$/i })).not.toHaveAttribute('aria-current')
  })

  test('toggle opens and closes the menu', () => {
    render(<Navigation />)
    const nav = screen.getByRole('navigation', { name: /main navigation/i })
    const toggle = screen.getByRole('button', { name: /open menu/i })
    expect(nav).toHaveAttribute('data-open', 'false')

    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(nav).toHaveAttribute('data-open', 'true')

    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  test.each([
    ['Escape', () => fireEvent.keyDown(document, { key: 'Escape' })],
    ['a click outside', () => fireEvent.click(document.body)],
    ['choosing a link', () => fireEvent.click(screen.getByRole('link', { name: /^events$/i }))],
  ])('%s closes the menu', (_name, act) => {
    render(<Navigation />)
    const toggle = screen.getByRole('button', { name: /open menu/i })
    fireEvent.click(toggle)
    act()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
})
