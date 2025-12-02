import { useState, useEffect, useMemo } from 'react'
import type { Venue, Seat } from '@/types/venue'
import { SeatMap } from './SeatMap'
import { SeatDetails } from './SeatDetails'
import { SelectionSummary } from './SelectionSummary'
import { MapControls } from './MapControls'
import { LoadingSpinner } from './LoadingSpinner'
import { ErrorBoundary } from './ErrorBoundary'
import { useSeatSelection } from '@/hooks/useSeatSelection'
import { useSeatDetails } from '@/hooks/useSeatDetails'
import { useWebSocket } from '@/hooks/useWebSocket'
import type { ColorMode } from '@/utils/seatColor'

function App() {
  const [venue, setVenue] = useState<Venue | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [colorMode, setColorMode] = useState<ColorMode>('status')
  const [highlightedSeats, setHighlightedSeats] = useState<Set<string>>(new Set())

  useEffect(() => {
    async function loadVenue() {
      try {
        setLoading(true)
        setError(null)
        const response = await fetch('/venue.json')
        if (!response.ok) {
          throw new Error(
            `Failed to load venue data: ${response.status} ${response.statusText}`
          )
        }
        const data = (await response.json()) as Venue

        // Validate venue data structure
        if (!data.venueId || !data.name || !data.sections || !Array.isArray(data.sections)) {
          throw new Error('Invalid venue data structure')
        }

        setVenue(data)
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error occurred')
        setError(error)
        console.error('Failed to load venue:', error)
      } finally {
        setLoading(false)
      }
    }

    loadVenue()
  }, [])

  const venueId = venue?.venueId ?? ''
  const { selectedSeats, toggleSeat, canSelectMore } =
    useSeatSelection(venueId)
  const { focusedSeat, setFocusedSeat } = useSeatDetails()
  const wsUpdates = useWebSocket(venue)

  // Apply WebSocket updates to venue
  useEffect(() => {
    if (wsUpdates.length === 0 || !venue) return

    try {
      setVenue((prevVenue) => {
        if (!prevVenue) return prevVenue

        const updatedVenue = { ...prevVenue }
        const updatesMap = new Map(wsUpdates.map((u) => [u.seatId, u.status]))

        updatedVenue.sections = updatedVenue.sections.map((section) => ({
          ...section,
          rows: section.rows.map((row) => ({
            ...row,
            seats: row.seats.map((seat) => {
              const newStatus = updatesMap.get(seat.id)
              return newStatus ? { ...seat, status: newStatus } : seat
            }),
          })),
        }))

        return updatedVenue
      })
    } catch (err) {
      console.error('Error applying WebSocket updates:', err)
      // Don't show error to user for WebSocket updates, just log it
    }
  }, [wsUpdates, venue])

  const allSeats = useMemo<Seat[]>(() => {
    if (!venue) return []
    return venue.sections.flatMap((section) =>
      section.rows.flatMap((row) => row.seats)
    )
  }, [venue])

  const focusedSeatData = useMemo(() => {
    if (!focusedSeat || !venue) return { seat: null, section: null, rowIndex: null }
    const seat = allSeats.find((s) => s.id === focusedSeat)
    if (!seat) return { seat: null, section: null, rowIndex: null }

    for (const section of venue.sections) {
      for (const row of section.rows) {
        if (row.seats.some((s) => s.id === focusedSeat)) {
          return { seat, section, rowIndex: row.index }
        }
      }
    }

    return { seat: null, section: null, rowIndex: null }
  }, [focusedSeat, venue, allSeats])

  const handleSeatClick = (seatId: string) => {
    try {
      const seat = allSeats.find((s) => s.id === seatId)
      if (!seat) return

      // Only allow selection of available or held seats
      if (seat.status === 'available' || seat.status === 'held') {
        // Allow toggle if seat is already selected (to deselect) or if we can select more
        if (selectedSeats.has(seatId) || canSelectMore) {
          toggleSeat(seatId)
        }
      }
      setFocusedSeat(seatId)
    } catch (err) {
      console.error('Error handling seat click:', err)
    }
  }

  const handleSeatFocus = (seatId: string) => {
    setFocusedSeat(seatId || null)
  }

  const handleRemoveSeat = (seatId: string) => {
    toggleSeat(seatId)
    if (focusedSeat === seatId) {
      setFocusedSeat(null)
    }
  }

  const handleHighlightSeats = (seatIds: string[]) => {
    setHighlightedSeats(new Set(seatIds))
    // Clear highlight after 3 seconds
    setTimeout(() => {
      setHighlightedSeats(new Set())
    }, 3000)
  }

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading venue data..." size="lg" />
  }

  if (error || !venue) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 transition-colors p-4">
        <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-red-200 dark:border-red-800 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-shrink-0">
              <svg
                className="h-8 w-8 text-red-600 dark:text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Failed to Load Venue Data
            </h1>
          </div>

          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {error
              ? error.message
              : 'Unable to load venue data. Please check your connection and try again.'}
          </p>

          {error?.stack && (
            <details className="mb-4">
              <summary className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer hover:text-gray-900 dark:hover:text-gray-100 mb-2">
                Error Details
              </summary>
              <pre className="text-xs text-gray-600 dark:text-gray-400 overflow-auto max-h-48 bg-gray-100 dark:bg-gray-800 p-2 rounded">
                {error.stack}
              </pre>
            </details>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => {
                setError(null)
                setLoading(true)
                window.location.reload()
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Retry
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-gray-600 dark:bg-gray-700 text-white rounded-md hover:bg-gray-700 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {venue.name}
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Map Controls */}
        {venue && (
          <div className="mb-4">
            <ErrorBoundary
              fallback={
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">
                    Error loading map controls
                  </p>
                </div>
              }
            >
              <MapControls
                venue={venue}
                colorMode={colorMode}
                onColorModeChange={setColorMode}
                onHighlightSeats={handleHighlightSeats}
              />
            </ErrorBoundary>
          </div>
        )}

        <div
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          role="region"
          aria-label="Seating map and selection"
        >
          {/* Seat Map - Takes 2 columns on desktop */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-4 h-[600px] lg:h-[700px] transition-colors">
              <ErrorBoundary
                fallback={
                  <div className="h-full flex items-center justify-center p-8">
                    <div className="text-center">
                      <p className="text-red-600 dark:text-red-400 mb-2">
                        Error rendering seat map
                      </p>
                      <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Reload
                      </button>
                    </div>
                  </div>
                }
              >
                <SeatMap
                  venue={venue}
                  onSeatClick={handleSeatClick}
                  onSeatFocus={handleSeatFocus}
                  selectedSeats={selectedSeats}
                  focusedSeat={focusedSeat}
                  colorMode={colorMode}
                  highlightedSeats={highlightedSeats}
                />
              </ErrorBoundary>
            </div>
          </div>

          {/* Sidebar - Seat Details and Summary */}
          <div className="space-y-6">
            <ErrorBoundary
              fallback={
                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm text-red-600 dark:text-red-400">
                    Error loading seat details
                  </p>
                </div>
              }
            >
              <SeatDetails
                seat={focusedSeatData.seat}
                section={focusedSeatData.section}
                rowIndex={focusedSeatData.rowIndex}
              />
            </ErrorBoundary>
            <ErrorBoundary
              fallback={
                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm text-red-600 dark:text-red-400">
                    Error loading selection summary
                  </p>
                </div>
              }
            >
              <SelectionSummary
                selectedSeats={selectedSeats}
                allSeats={allSeats}
                onRemove={handleRemoveSeat}
              />
            </ErrorBoundary>
          </div>
        </div>

        {/* Screen reader announcements */}
        <div
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
          id="selection-announcements"
        >
          {selectedSeats.size > 0 &&
            `${selectedSeats.size} seat${selectedSeats.size !== 1 ? 's' : ''} selected`}
        </div>
      </main>
    </div>
  )
}

export default App

