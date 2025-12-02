import { describe, it, expect } from 'vitest'
import { getPrice, PRICE_TIERS } from '../priceTiers'

describe('priceTiers utilities', () => {
  describe('getPrice', () => {
    it('should return correct price for tier 1', () => {
      expect(getPrice(1)).toBe(50)
    })

    it('should return correct price for tier 2', () => {
      expect(getPrice(2)).toBe(75)
    })

    it('should return correct price for tier 3', () => {
      expect(getPrice(3)).toBe(100)
    })

    it('should return correct price for tier 4', () => {
      expect(getPrice(4)).toBe(150)
    })

    it('should return 0 for unknown tier', () => {
      expect(getPrice(99)).toBe(0)
    })
  })

  describe('PRICE_TIERS', () => {
    it('should have correct price mappings', () => {
      expect(PRICE_TIERS[1]).toBe(50)
      expect(PRICE_TIERS[2]).toBe(75)
      expect(PRICE_TIERS[3]).toBe(100)
      expect(PRICE_TIERS[4]).toBe(150)
    })
  })
})

