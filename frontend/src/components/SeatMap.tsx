import { useMemo, useRef, useState, useEffect } from 'react'
import type { Venue, Seat, Section } from '@/types/venue'
import { Seat as SeatComponent } from './Seat'
import type { ColorMode } from '@/utils/seatColor'

interface SeatMapProps {
  venue: Venue
  onSeatClick: (seatId: string) => void
  onSeatFocus: (seatId: string) => void
  selectedSeats: Set<string>
  focusedSeat: string | null
  colorMode: ColorMode
  highlightedSeats: Set<string>
}

interface SeatWithSection extends Seat {
  section: Section
  rowIndex: number
}

export function SeatMap({
  venue,
  onSeatClick,
  onSeatFocus,
  selectedSeats,
  focusedSeat,
  colorMode,
  highlightedSeats,
}: SeatMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 })
  const [isPanning, setIsPanning] = useState(false)
  const [panStart, setPanStart] = useState({ x: 0, y: 0 })
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(null)

  const seatsWithSection = useMemo<SeatWithSection[]>(() => {
    try {
      return venue.sections.flatMap((section) =>
        section.rows.flatMap((row) =>
          row.seats.map((seat) => ({
            ...seat,
            section,
            rowIndex: row.index,
          }))
        )
      )
    } catch (error) {
      console.error('Error processing seats:', error)
      return []
    }
  }, [venue])

  // Mouse wheel zoom
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = e.deltaY > 0 ? 0.9 : 1.1
      const rect = container.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      const newScale = Math.max(0.5, Math.min(3, transform.scale * delta))
      const scaleChange = newScale / transform.scale

      setTransform({
        x: mouseX - (mouseX - transform.x) * scaleChange,
        y: mouseY - (mouseY - transform.y) * scaleChange,
        scale: newScale,
      })
    }

    container.addEventListener('wheel', handleWheel, { passive: false })
    return () => container.removeEventListener('wheel', handleWheel)
  }, [transform])

  // Mouse pan
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsPanning(true)
      setPanStart({ x: e.clientX - transform.x, y: e.clientY - transform.y })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setTransform({
        ...transform,
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      })
    }
  }

  const handleMouseUp = () => {
    setIsPanning(false)
  }

  // Touch gestures (pinch zoom and pan)
  const getTouchDistance = (touch1: React.Touch, touch2: React.Touch): number => {
    const dx = touch1.clientX - touch2.clientX
    const dy = touch1.clientY - touch2.clientY
    return Math.sqrt(dx * dx + dy * dy)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const distance = getTouchDistance(e.touches[0]!, e.touches[1]!)
      setLastTouchDistance(distance)
    } else if (e.touches.length === 1) {
      const touch = e.touches[0]
      if (touch) {
        setIsPanning(true)
        setPanStart({ x: touch.clientX - transform.x, y: touch.clientY - transform.y })
      }
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault()
    if (e.touches.length === 2 && lastTouchDistance !== null) {
      const touch1 = e.touches[0]
      const touch2 = e.touches[1]
      if (touch1 && touch2) {
        const currentDistance = getTouchDistance(touch1, touch2)
        const scaleChange = currentDistance / lastTouchDistance
        const newScale = Math.max(0.5, Math.min(3, transform.scale * scaleChange))

        const rect = containerRef.current?.getBoundingClientRect()
        if (rect) {
          const centerX = (touch1.clientX + touch2.clientX) / 2 - rect.left
          const centerY = (touch1.clientY + touch2.clientY) / 2 - rect.top

          setTransform({
            x: centerX - (centerX - transform.x) * scaleChange,
            y: centerY - (centerY - transform.y) * scaleChange,
            scale: newScale,
          })
        }
        setLastTouchDistance(currentDistance)
      }
    } else if (e.touches.length === 1 && isPanning) {
      const touch = e.touches[0]
      if (touch) {
        setTransform({
          ...transform,
          x: touch.clientX - panStart.x,
          y: touch.clientY - panStart.y,
        })
      }
    }
  }

  const handleTouchEnd = () => {
    setIsPanning(false)
    setLastTouchDistance(null)
  }

  return (
    /* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */
    <div
      ref={containerRef}
      className="w-full h-full overflow-hidden bg-gray-50 dark:bg-gray-900 relative"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
      role="application"
      aria-label="Interactive seating map with zoom and pan controls. Use mouse wheel to zoom, drag to pan, or pinch on touch devices."
      tabIndex={0}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${venue.map.width} ${venue.map.height}`}
        className="w-full h-full"
        role="application"
        aria-label={`Seating map for ${venue.name}`}
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transformOrigin: '0 0',
        }}
      >
        {seatsWithSection.map((seat) => (
          <SeatComponent
            key={seat.id}
            seat={seat}
            isSelected={selectedSeats.has(seat.id)}
            isFocused={focusedSeat === seat.id}
            isHighlighted={highlightedSeats.has(seat.id)}
            colorMode={colorMode}
            onSelect={onSeatClick}
            onFocus={onSeatFocus}
          />
        ))}
      </svg>
      {highlightedSeats.size > 0 && (
        <div className="absolute top-2 right-2 px-3 py-1 bg-blue-600 text-white text-sm rounded-md shadow-lg">
          {highlightedSeats.size} seats highlighted
        </div>
      )}
    </div>
  )
}

