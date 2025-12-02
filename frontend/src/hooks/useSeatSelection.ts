import { useState, useEffect, useCallback } from 'react'
import { MAX_SELECTED_SEATS } from '@/constants'
import { saveSelection, loadSelection } from '@/utils/storage'

interface UseSeatSelectionReturn {
  selectedSeats: Set<string>
  toggleSeat: (seatId: string) => void
  isSelected: (seatId: string) => boolean
  canSelectMore: boolean
  clearSelection: () => void
}

export function useSeatSelection(venueId: string): UseSeatSelectionReturn {
  const [selectedSeats, setSelectedSeats] = useState<Set<string>>(new Set())

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = loadSelection(venueId)
    if (loaded.length > 0) {
      setSelectedSeats(new Set(loaded))
    }
  }, [venueId])

  // Save to localStorage whenever selection changes
  useEffect(() => {
    if (selectedSeats.size > 0) {
      saveSelection(venueId, Array.from(selectedSeats))
    } else {
      // Clear localStorage if no seats selected
      const loaded = loadSelection(venueId)
      if (loaded.length > 0) {
        saveSelection(venueId, [])
      }
    }
  }, [selectedSeats, venueId])

  const toggleSeat = useCallback(
    (seatId: string) => {
      setSelectedSeats((prev) => {
        const next = new Set(prev)
        if (next.has(seatId)) {
          next.delete(seatId)
        } else {
          if (next.size < MAX_SELECTED_SEATS) {
            next.add(seatId)
          }
        }
        return next
      })
    },
    []
  )

  const isSelected = useCallback(
    (seatId: string) => {
      return selectedSeats.has(seatId)
    },
    [selectedSeats]
  )

  const clearSelection = useCallback(() => {
    setSelectedSeats(new Set())
    saveSelection(venueId, [])
  }, [venueId])

  const canSelectMore = selectedSeats.size < MAX_SELECTED_SEATS

  return {
    selectedSeats,
    toggleSeat,
    isSelected,
    canSelectMore,
    clearSelection,
  }
}

