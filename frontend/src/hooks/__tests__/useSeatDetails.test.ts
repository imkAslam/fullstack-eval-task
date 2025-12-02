import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSeatDetails } from '../useSeatDetails'

describe('useSeatDetails', () => {
  it('should initialize with null focused seat', () => {
    const { result } = renderHook(() => useSeatDetails())
    expect(result.current.focusedSeat).toBeNull()
  })

  it('should set focused seat', () => {
    const { result } = renderHook(() => useSeatDetails())

    act(() => {
      result.current.setFocusedSeat('A-1-01')
    })

    expect(result.current.focusedSeat).toBe('A-1-01')
  })

  it('should clear focused seat', () => {
    const { result } = renderHook(() => useSeatDetails())

    act(() => {
      result.current.setFocusedSeat('A-1-01')
    })

    expect(result.current.focusedSeat).toBe('A-1-01')

    act(() => {
      result.current.clearFocusedSeat()
    })

    expect(result.current.focusedSeat).toBeNull()
  })

  it('should update focused seat', () => {
    const { result } = renderHook(() => useSeatDetails())

    act(() => {
      result.current.setFocusedSeat('A-1-01')
    })

    expect(result.current.focusedSeat).toBe('A-1-01')

    act(() => {
      result.current.setFocusedSeat('A-1-02')
    })

    expect(result.current.focusedSeat).toBe('A-1-02')
  })
})

