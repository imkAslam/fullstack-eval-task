import type { Venue, Seat } from '@/types/venue'
import { isSeatSelectable } from './seatStatus'

export interface AdjacentSeatGroup {
  seats: Seat[]
  sectionId: string
  rowIndex: number
  startCol: number
}

/**
 * Finds N adjacent available seats in the same row
 */
export function findAdjacentSeats(
  venue: Venue,
  count: number,
  maxDistance: number = 50
): AdjacentSeatGroup | null {
  for (const section of venue.sections) {
    for (const row of section.rows) {
      const availableSeats = row.seats.filter((seat) =>
        isSeatSelectable(seat.status)
      )

      if (availableSeats.length < count) {
        continue
      }

      // Sort seats by column number
      const sortedSeats = [...availableSeats].sort((a, b) => a.col - b.col)

      // Try to find consecutive seats
      for (let i = 0; i <= sortedSeats.length - count; i++) {
        const group = sortedSeats.slice(i, i + count)
        const isConsecutive = group.every((seat, idx) => {
          if (idx === 0) return true
          const prevSeat = group[idx - 1]
          if (!prevSeat) return false
          // Check if seats are adjacent (col difference is 1)
          return seat.col === prevSeat.col + 1
        })

        if (isConsecutive && group[0]) {
          return {
            seats: group,
            sectionId: section.id,
            rowIndex: row.index,
            startCol: group[0].col,
          }
        }
      }

      // If no consecutive seats found, try finding seats within maxDistance
      for (let i = 0; i <= sortedSeats.length - count; i++) {
        const group = sortedSeats.slice(i, i + count)
        const firstSeat = group[0]
        const lastSeat = group[group.length - 1]
        if (!firstSeat || !lastSeat) continue
        const distance = Math.abs(lastSeat.x - firstSeat.x)

        if (distance <= maxDistance && group[0]) {
          return {
            seats: group,
            sectionId: section.id,
            rowIndex: row.index,
            startCol: group[0].col,
          }
        }
      }
    }
  }

  return null
}

