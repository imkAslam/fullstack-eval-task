export const MAX_SELECTED_SEATS = 8
export const STORAGE_KEY_PREFIX = 'venue-selection'

export const SEAT_STATUS_COLORS: Record<string, string> = {
  available: '#10b981', // green
  reserved: '#f59e0b', // amber
  sold: '#ef4444', // red
  held: '#6366f1', // indigo
  selected: '#3b82f6', // blue
}

export const PRICE_TIER_COLORS: Record<number, string> = {
  1: '#10b981', // green
  2: '#3b82f6', // blue
  3: '#8b5cf6', // purple
  4: '#f59e0b', // amber
}

