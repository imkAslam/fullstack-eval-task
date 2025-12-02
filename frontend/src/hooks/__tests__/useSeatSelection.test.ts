import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSeatSelection } from '../useSeatSelection'

describe('useSeatSelection', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('should initialize with empty selection', () => {
    const { result } = renderHook(() => useSeatSelection('arena-01'))
    expect(result.current.selectedSeats.size).toBe(0)
    expect(result.current.canSelectMore).toBe(true)
  })

  it('should load selection from localStorage on mount', () => {
    localStorage.setItem('venue-selection-arena-01', JSON.stringify(['A-1-01', 'A-1-02']))
    const { result } = renderHook(() => useSeatSelection('arena-01'))
    expect(result.current.selectedSeats.has('A-1-01')).toBe(true)
    expect(result.current.selectedSeats.has('A-1-02')).toBe(true)
    expect(result.current.selectedSeats.size).toBe(2)
  })

  it('should toggle seat selection', () => {
    const { result } = renderHook(() => useSeatSelection('arena-01'))

    act(() => {
      result.current.toggleSeat('A-1-01')
    })

    expect(result.current.isSelected('A-1-01')).toBe(true)
    expect(result.current.selectedSeats.size).toBe(1)

    act(() => {
      result.current.toggleSeat('A-1-01')
    })

    expect(result.current.isSelected('A-1-01')).toBe(false)
    expect(result.current.selectedSeats.size).toBe(0)
  })

  it('should not exceed max selected seats', () => {
    const { result } = renderHook(() => useSeatSelection('arena-01'))

    // Add 8 seats
    for (let i = 1; i <= 8; i++) {
      act(() => {
        result.current.toggleSeat(`A-1-0${i}`)
      })
    }

    expect(result.current.selectedSeats.size).toBe(8)
    expect(result.current.canSelectMore).toBe(false)

    // Try to add 9th seat
    act(() => {
      result.current.toggleSeat('A-1-09')
    })

    expect(result.current.selectedSeats.size).toBe(8)
    expect(result.current.selectedSeats.has('A-1-09')).toBe(false)
  })

  it('should save selection to localStorage', () => {
    const { result } = renderHook(() => useSeatSelection('arena-01'))

    act(() => {
      result.current.toggleSeat('A-1-01')
      result.current.toggleSeat('A-1-02')
    })

    // Wait for useEffect to save
    const stored = localStorage.getItem('venue-selection-arena-01')
    expect(stored).toBeTruthy()
    const parsed = JSON.parse(stored!)
    expect(parsed).toContain('A-1-01')
    expect(parsed).toContain('A-1-02')
  })

  it('should clear selection', () => {
    const { result } = renderHook(() => useSeatSelection('arena-01'))

    act(() => {
      result.current.toggleSeat('A-1-01')
      result.current.toggleSeat('A-1-02')
    })

    expect(result.current.selectedSeats.size).toBe(2)

    act(() => {
      result.current.clearSelection()
    })

    expect(result.current.selectedSeats.size).toBe(0)
    const stored = localStorage.getItem('venue-selection-arena-01')
    expect(stored).toBeTruthy()
    const parsed = JSON.parse(stored!)
    expect(parsed).toEqual([])
  })
})

