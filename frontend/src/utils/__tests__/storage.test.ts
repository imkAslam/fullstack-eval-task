import { describe, it, expect, beforeEach } from 'vitest'
import { saveSelection, loadSelection, clearSelection, getStorageKey } from '../storage'

describe('storage utilities', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('getStorageKey', () => {
    it('should generate correct storage key', () => {
      expect(getStorageKey('arena-01')).toBe('venue-selection-arena-01')
    })
  })

  describe('saveSelection', () => {
    it('should save seat IDs to localStorage', () => {
      saveSelection('arena-01', ['A-1-01', 'A-1-02'])
      const stored = localStorage.getItem('venue-selection-arena-01')
      expect(stored).toBeTruthy()
      const parsed = JSON.parse(stored!)
      expect(parsed).toEqual(['A-1-01', 'A-1-02'])
    })

    it('should handle empty array', () => {
      saveSelection('arena-01', [])
      const stored = localStorage.getItem('venue-selection-arena-01')
      expect(stored).toBeTruthy()
      const parsed = JSON.parse(stored!)
      expect(parsed).toEqual([])
    })
  })

  describe('loadSelection', () => {
    it('should load seat IDs from localStorage', () => {
      localStorage.setItem('venue-selection-arena-01', JSON.stringify(['A-1-01', 'A-1-02']))
      const loaded = loadSelection('arena-01')
      expect(loaded).toEqual(['A-1-01', 'A-1-02'])
    })

    it('should return empty array if nothing stored', () => {
      const loaded = loadSelection('arena-01')
      expect(loaded).toEqual([])
    })

    it('should handle invalid JSON gracefully', () => {
      localStorage.setItem('venue-selection-arena-01', 'invalid json')
      const loaded = loadSelection('arena-01')
      expect(loaded).toEqual([])
    })

    it('should handle non-array data gracefully', () => {
      localStorage.setItem('venue-selection-arena-01', JSON.stringify({ invalid: 'data' }))
      const loaded = loadSelection('arena-01')
      expect(loaded).toEqual([])
    })
  })

  describe('clearSelection', () => {
    it('should remove selection from localStorage', () => {
      localStorage.setItem('venue-selection-arena-01', JSON.stringify(['A-1-01']))
      clearSelection('arena-01')
      const stored = localStorage.getItem('venue-selection-arena-01')
      expect(stored).toBeNull()
    })
  })
})

