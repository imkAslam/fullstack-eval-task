import type { Seat } from '@/types/venue'
import { MAX_SELECTED_SEATS } from '@/constants'
import { getPrice } from '@/utils/priceTiers'

interface SelectionSummaryProps {
  selectedSeats: Set<string>
  allSeats: Seat[]
  onRemove: (seatId: string) => void
}

export function SelectionSummary({
  selectedSeats,
  allSeats,
  onRemove,
}: SelectionSummaryProps) {
  const selectedSeatsArray = Array.from(selectedSeats)
  const selectedSeatData = selectedSeatsArray
    .map((id) => allSeats.find((seat) => seat.id === id))
    .filter((seat): seat is Seat => seat !== undefined)

  const subtotal = selectedSeatData.reduce((sum, seat) => {
    return sum + getPrice(seat.priceTier)
  }, 0)

  const seatsRemaining = MAX_SELECTED_SEATS - selectedSeats.size

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
        Selection Summary
      </h3>
      <div className="mb-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {selectedSeats.size} of {MAX_SELECTED_SEATS} seats selected
        </p>
        {seatsRemaining > 0 && (
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
            {seatsRemaining} seat{seatsRemaining !== 1 ? 's' : ''} remaining
          </p>
        )}
        {seatsRemaining === 0 && (
          <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
            Maximum seats selected
          </p>
        )}
      </div>

      {selectedSeatData.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-sm">No seats selected</p>
      ) : (
        <div className="space-y-2 mb-4">
          <ul className="space-y-2" aria-label="Selected seats">
            {selectedSeatData.map((seat) => (
              <li
                key={seat.id}
                className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600"
              >
                <div className="flex-1">
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {seat.id}
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                    ${getPrice(seat.priceTier)}
                  </span>
                </div>
                <button
                  onClick={() => onRemove(seat.id)}
                  className="ml-2 px-2 py-1 text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                  aria-label={`Remove seat ${seat.id} from selection`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex items-center justify-between">
          <span className="text-base font-semibold text-gray-900 dark:text-gray-100">
            Subtotal:
          </span>
          <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
            ${subtotal.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  )
}

