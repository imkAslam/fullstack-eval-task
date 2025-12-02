import type { Seat, Section } from '@/types/venue'
import { getPrice } from '@/utils/priceTiers'

interface SeatDetailsProps {
  seat: Seat | null
  section: Section | null
  rowIndex: number | null
}

export function SeatDetails({ seat, section, rowIndex }: SeatDetailsProps) {
  if (!seat || !section) {
    return (
      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
        <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">
          Seat Details
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Click or focus on a seat to view details
        </p>
      </div>
    )
  }

  const price = getPrice(seat.priceTier)

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 transition-colors">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
        Seat Details
      </h3>
      <dl className="space-y-2">
        <div>
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Seat ID
          </dt>
          <dd className="text-base font-semibold text-gray-900 dark:text-gray-100">
            {seat.id}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Section
          </dt>
          <dd className="text-base text-gray-900 dark:text-gray-100">
            {section.label}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Row
          </dt>
          <dd className="text-base text-gray-900 dark:text-gray-100">
            {rowIndex ?? 'N/A'}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Column
          </dt>
          <dd className="text-base text-gray-900 dark:text-gray-100">{seat.col}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Status
          </dt>
          <dd className="text-base capitalize text-gray-900 dark:text-gray-100">
            {seat.status}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Price Tier
          </dt>
          <dd className="text-base text-gray-900 dark:text-gray-100">
            Tier {seat.priceTier}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Price
          </dt>
          <dd className="text-base font-semibold text-gray-900 dark:text-gray-100">
            ${price}
          </dd>
        </div>
      </dl>
    </div>
  )
}

