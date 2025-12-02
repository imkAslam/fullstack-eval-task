import type { SeatStatus } from '@/types/venue'
import { SEAT_STATUS_COLORS, PRICE_TIER_COLORS } from '@/constants'

export type ColorMode = 'status' | 'price-tier'

export function getSeatColor(
  status: SeatStatus,
  priceTier: number,
  isSelected: boolean,
  colorMode: ColorMode = 'status'
): string {
  if (isSelected) {
    return SEAT_STATUS_COLORS.selected ?? '#3b82f6'
  }

  if (colorMode === 'price-tier') {
    return PRICE_TIER_COLORS[priceTier] ?? PRICE_TIER_COLORS[1] ?? '#10b981'
  }

  const color = SEAT_STATUS_COLORS[status]
  return color ?? SEAT_STATUS_COLORS.available ?? '#10b981'
}

