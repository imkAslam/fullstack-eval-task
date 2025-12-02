import { STORAGE_KEY_PREFIX } from '@/constants'

export function getStorageKey(venueId: string): string {
  return `${STORAGE_KEY_PREFIX}-${venueId}`
}

export function saveSelection(venueId: string, seatIds: string[]): void {
  try {
    const key = getStorageKey(venueId)
    localStorage.setItem(key, JSON.stringify(seatIds))
  } catch (error) {
    console.error('Failed to save selection to localStorage:', error)
  }
}

export function loadSelection(venueId: string): string[] {
  try {
    const key = getStorageKey(venueId)
    const stored = localStorage.getItem(key)
    if (!stored) {
      return []
    }
    const parsed = JSON.parse(stored) as unknown
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed
    }
    return []
  } catch (error) {
    console.error('Failed to load selection from localStorage:', error)
    return []
  }
}

export function clearSelection(venueId: string): void {
  try {
    const key = getStorageKey(venueId)
    localStorage.removeItem(key)
  } catch (error) {
    console.error('Failed to clear selection from localStorage:', error)
  }
}

