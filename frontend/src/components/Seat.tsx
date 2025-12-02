import { memo } from 'react'
import type { Seat as SeatType } from '@/types/venue'
import { isSeatSelectable } from '@/utils/seatStatus'
import { getSeatColor, type ColorMode } from '@/utils/seatColor'
import { getPrice } from '@/utils/priceTiers'

interface SeatProps {
  seat: SeatType
  isSelected: boolean
  isFocused: boolean
  isHighlighted: boolean
  colorMode: ColorMode
  onSelect: (id: string) => void
  onFocus: (id: string) => void
}

function SeatComponent({
  seat,
  isSelected,
  isFocused,
  isHighlighted,
  colorMode,
  onSelect,
  onFocus,
}: SeatProps) {
  const selectable = isSeatSelectable(seat.status)
  let fillColor = getSeatColor(seat.status, seat.priceTier, isSelected, colorMode)
  
  // Override color if highlighted
  if (isHighlighted && !isSelected) {
    fillColor = '#fbbf24' // amber for highlight
  }
  
  const price = getPrice(seat.priceTier)

  const handleClick = () => {
    if (selectable) {
      onSelect(seat.id)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (selectable && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      onSelect(seat.id)
    }
  }

  const handleFocus = () => {
    onFocus(seat.id)
  }

  const handleBlur = () => {
    // Blur is handled by focus management in parent
    // Don't clear focus on blur to maintain keyboard navigation
  }

  const ariaLabel = `Seat ${seat.id}, ${seat.status}, $${price}`

  return (
    <circle
      cx={seat.x}
      cy={seat.y}
      r={isFocused ? 8 : isHighlighted ? 7 : 6}
      fill={fillColor}
      stroke={
        isFocused
          ? '#1f2937'
          : isHighlighted
            ? '#f59e0b'
            : isSelected
              ? '#1e40af'
              : 'transparent'
      }
      strokeWidth={isFocused ? 2 : isHighlighted || isSelected ? 1.5 : 0}
      opacity={selectable ? 1 : 0.5}
      className="cursor-pointer transition-all hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      tabIndex={selectable ? 0 : -1}
      aria-label={ariaLabel}
      role="button"
      aria-pressed={isSelected}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
    />
  )
}

export const Seat = memo(SeatComponent, (prevProps, nextProps) => {
  return (
    prevProps.seat.id === nextProps.seat.id &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.isFocused === nextProps.isFocused &&
    prevProps.isHighlighted === nextProps.isHighlighted &&
    prevProps.seat.status === nextProps.seat.status &&
    prevProps.colorMode === nextProps.colorMode &&
    prevProps.seat.priceTier === nextProps.seat.priceTier
  )
})

