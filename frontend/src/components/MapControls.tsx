import { useState } from 'react'
import type { Venue } from '@/types/venue'
import { findAdjacentSeats } from '@/utils/findAdjacentSeats'
import { useTheme } from '@/hooks/useTheme'
import type { ColorMode } from '@/utils/seatColor'

interface MapControlsProps {
  venue: Venue
  colorMode: ColorMode
  onColorModeChange: (mode: ColorMode) => void
  onHighlightSeats: (seatIds: string[]) => void
}

export function MapControls({
  venue,
  colorMode,
  onColorModeChange,
  onHighlightSeats,
}: MapControlsProps) {
  const { theme, toggleTheme } = useTheme()
  const [adjacentCount, setAdjacentCount] = useState(2)
  const [isFinding, setIsFinding] = useState(false)

  const handleFindAdjacent = () => {
    setIsFinding(true)
    const result = findAdjacentSeats(venue, adjacentCount)
    if (result) {
      onHighlightSeats(result.seats.map((s) => s.id))
      setTimeout(() => {
        setIsFinding(false)
      }, 3000)
    } else {
      alert(`Could not find ${adjacentCount} adjacent seats`)
      setIsFinding(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
      {/* Heat-map Toggle */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          View:
        </span>
        <div className="flex rounded-md shadow-sm" role="group">
          <button
            onClick={() => onColorModeChange('status')}
            className={`px-3 py-1.5 text-sm font-medium rounded-l-md border ${
              colorMode === 'status'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
            }`}
            aria-pressed={colorMode === 'status'}
          >
            Status
          </button>
          <button
            onClick={() => onColorModeChange('price-tier')}
            className={`px-3 py-1.5 text-sm font-medium rounded-r-md border-t border-r border-b ${
              colorMode === 'price-tier'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
            }`}
            aria-pressed={colorMode === 'price-tier'}
          >
            Price Tier
          </button>
        </div>
      </div>

      {/* Find Adjacent Seats */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Find:
        </span>
        <input
          type="number"
          min="2"
          max="8"
          value={adjacentCount}
          onChange={(e) => setAdjacentCount(Math.max(2, Math.min(8, parseInt(e.target.value) || 2)))}
          className="w-16 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        />
        <button
          onClick={handleFindAdjacent}
          disabled={isFinding}
          className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400 rounded-md transition-colors"
        >
          {isFinding ? 'Finding...' : 'Adjacent Seats'}
        </button>
      </div>

      {/* Dark Mode Toggle */}
      <button
        onClick={toggleTheme}
        className="ml-auto px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      >
        {theme === 'light' ? '🌙' : '☀️'}
      </button>
    </div>
  )
}

