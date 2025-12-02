import { writeFileSync } from 'fs'
import { join } from 'path'
import type { Venue, Section, Row, Seat, SeatStatus } from '../src/types/venue'

const TARGET_SEATS = 15000
const MAP_WIDTH = 2048
const MAP_HEIGHT = 1536

const SECTIONS = [
  { id: 'A', label: 'Lower Bowl A', priceTier: 1, rows: 30, seatsPerRow: 50 },
  { id: 'B', label: 'Lower Bowl B', priceTier: 1, rows: 30, seatsPerRow: 50 },
  { id: 'C', label: 'Lower Bowl C', priceTier: 2, rows: 25, seatsPerRow: 60 },
  { id: 'D', label: 'Lower Bowl D', priceTier: 2, rows: 25, seatsPerRow: 60 },
  { id: 'E', label: 'Upper Bowl E', priceTier: 3, rows: 20, seatsPerRow: 70 },
  { id: 'F', label: 'Upper Bowl F', priceTier: 3, rows: 20, seatsPerRow: 70 },
  { id: 'G', label: 'Upper Bowl G', priceTier: 4, rows: 15, seatsPerRow: 80 },
]

const STATUSES: SeatStatus[] = ['available', 'reserved', 'sold', 'held']
const STATUS_WEIGHTS = [0.7, 0.1, 0.15, 0.05] // 70% available, 10% reserved, 15% sold, 5% held

function weightedRandomStatus(): SeatStatus {
  const random = Math.random()
  let sum = 0
  for (let i = 0; i < STATUSES.length; i++) {
    sum += STATUS_WEIGHTS[i]
    if (random <= sum) {
      return STATUSES[i]
    }
  }
  return 'available'
}

function generateSeats(
  sectionId: string,
  rowIndex: number,
  startCol: number,
  count: number,
  startX: number,
  startY: number,
  priceTier: number
): Seat[] {
  const seats: Seat[] = []
  const seatSpacing = 30
  const rowSpacing = 40

  for (let col = 0; col < count; col++) {
    const x = startX + col * seatSpacing
    const y = startY + (rowIndex - 1) * rowSpacing
    const seatId = `${sectionId}-${rowIndex}-${String(startCol + col).padStart(2, '0')}`

    seats.push({
      id: seatId,
      col: startCol + col,
      x,
      y,
      priceTier,
      status: weightedRandomStatus(),
    })
  }

  return seats
}

function generateVenue(): Venue {
  const sections: Section[] = []
  let totalSeats = 0
  let currentX = 100
  const currentY = 100

  for (const sectionConfig of SECTIONS) {
    const rows: Row[] = []

    for (let rowIndex = 1; rowIndex <= sectionConfig.rows; rowIndex++) {
      const seats = generateSeats(
        sectionConfig.id,
        rowIndex,
        1,
        sectionConfig.seatsPerRow,
        currentX,
        currentY,
        sectionConfig.priceTier
      )

      rows.push({
        index: rowIndex,
        seats,
      })

      totalSeats += seats.length

      // Stop if we've reached target
      if (totalSeats >= TARGET_SEATS) {
        break
      }
    }

    // Adjust if we exceeded target
    if (totalSeats > TARGET_SEATS) {
      const excess = totalSeats - TARGET_SEATS
      const lastRow = rows[rows.length - 1]
      if (lastRow && lastRow.seats.length > excess) {
        lastRow.seats = lastRow.seats.slice(0, lastRow.seats.length - excess)
        totalSeats -= excess
      }
    }

    sections.push({
      id: sectionConfig.id,
      label: sectionConfig.label,
      transform: {
        x: currentX,
        y: currentY,
        scale: 1,
      },
      rows,
    })

    // Move to next section position
    currentX += sectionConfig.seatsPerRow * 30 + 200

    if (totalSeats >= TARGET_SEATS) {
      break
    }
  }

  return {
    venueId: 'arena-01',
    name: 'Metropolis Arena',
    map: {
      width: MAP_WIDTH,
      height: MAP_HEIGHT,
    },
    sections,
  }
}

function main() {
  console.log('Generating venue with ~15,000 seats...')
  const venue = generateVenue()

  // Count total seats
  const totalSeats = venue.sections.reduce(
    (sum, section) =>
      sum + section.rows.reduce((rowSum, row) => rowSum + row.seats.length, 0),
    0
  )

  console.log(`Generated venue with ${totalSeats} seats`)
  console.log(`Sections: ${venue.sections.length}`)

  const outputPath = join(process.cwd(), 'public', 'venue-large.json')
  writeFileSync(outputPath, JSON.stringify(venue, null, 2), 'utf-8')

  console.log(`Venue data written to ${outputPath}`)
  console.log('\nTo use the large venue, rename venue-large.json to venue.json')
}

main()

