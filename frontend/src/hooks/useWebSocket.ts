import { useEffect, useRef, useState } from 'react'
import type { Venue, SeatStatus } from '@/types/venue'

interface SeatStatusUpdate {
  seatId: string
  status: SeatStatus
}

export function useWebSocket(venue: Venue | null) {
  const [updates, setUpdates] = useState<SeatStatusUpdate[]>([])
  const intervalRef = useRef<number | null>(null)
  const venueRef = useRef<Venue | null>(venue)

  useEffect(() => {
    venueRef.current = venue
  }, [venue])

  useEffect(() => {
    if (!venue) {
      setUpdates([])
      return
    }

    // Simulate WebSocket updates by randomly changing seat statuses
    const simulateUpdates = () => {
      const currentVenue = venueRef.current
      if (!currentVenue) return

      const allSeats = currentVenue.sections.flatMap((section) =>
        section.rows.flatMap((row) => row.seats)
      )

      // Randomly update 1-3 seats every 5-10 seconds
      const numUpdates = Math.floor(Math.random() * 3) + 1
      const newUpdates: SeatStatusUpdate[] = []

      for (let i = 0; i < numUpdates; i++) {
        const randomSeat = allSeats[Math.floor(Math.random() * allSeats.length)]
        if (!randomSeat) continue

        // Only update available/reserved seats to simulate real-time changes
        if (randomSeat.status === 'available' || randomSeat.status === 'reserved') {
          const newStatus: SeatStatus =
            Math.random() > 0.5 ? 'reserved' : 'available'
          newUpdates.push({
            seatId: randomSeat.id,
            status: newStatus,
          })
        }
      }

      if (newUpdates.length > 0) {
        setUpdates(newUpdates)
      }
    }

    // Start simulation
    const delay = 5000 + Math.random() * 5000 // 5-10 seconds
    intervalRef.current = window.setInterval(simulateUpdates, delay)

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
      }
      setUpdates([])
    }
  }, [venue])

  return updates
}

