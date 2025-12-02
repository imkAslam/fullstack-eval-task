import type { SeatStatus } from '@/types/venue'
import { SEAT_STATUS_COLORS } from '@/constants'

export function getSeatColor(status: SeatStatus, isSelected: boolean): string {
  if (isSelected) {
    return SEAT_STATUS_COLORS.selected ?? '#3b82f6'
  }
  const color = SEAT_STATUS_COLORS[status]
  return color ?? SEAT_STATUS_COLORS.available ?? '#10b981'
}

export function isSeatSelectable(status: SeatStatus): boolean {
  return status === 'available' || status === 'held'
}

