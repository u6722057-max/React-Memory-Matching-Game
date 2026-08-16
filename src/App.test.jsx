import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('memory game', () => {
  it('renders 20 hidden cards and the starting score', () => {
    render(<App />)
    expect(screen.getAllByRole('button', { name: 'Hidden card' })).toHaveLength(20)
    expect(screen.getByText('10', { selector: '.stat strong' })).toBeInTheDocument()
    expect(screen.getByText('0', { selector: '.stat strong' })).toBeInTheDocument()
  })

  it('keeps a matched pair revealed and increases the score', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    render(<App />)
    const cards = screen.getAllByRole('button', { name: 'Hidden card' })
    fireEvent.click(cards[0])
    fireEvent.click(cards[1])
    expect(screen.getByText('1', { selector: '.stat strong' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Card 1' })).toHaveLength(2)
  })

  it('removes a life for a mismatch', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    render(<App />)
    const cards = screen.getAllByRole('button', { name: 'Hidden card' })
    fireEvent.click(cards[0])
    fireEvent.click(cards[2])
    expect(screen.getByText('9', { selector: '.stat strong' })).toBeInTheDocument()
    expect(screen.getByText(/Not a match/)).toBeInTheDocument()
  })
})
