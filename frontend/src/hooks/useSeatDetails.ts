import { useState, useCallback } from 'react'

interface UseSeatDetailsReturn {
  focusedSeat: string | null
  setFocusedSeat: (seatId: string | null) => void
  clearFocusedSeat: () => void
}

export function useSeatDetails(): UseSeatDetailsReturn {
  const [focusedSeat, setFocusedSeatState] = useState<string | null>(null)

  const setFocusedSeat = useCallback((seatId: string | null) => {
    setFocusedSeatState(seatId)
  }, [])

  const clearFocusedSeat = useCallback(() => {
    setFocusedSeatState(null)
  }, [])

  return {
    focusedSeat,
    setFocusedSeat,
    clearFocusedSeat,
  }
}

