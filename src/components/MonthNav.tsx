import { nextMonth, previousMonth } from '../stats'
import Chevron from './Chevron'

function label(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
}

interface Props {
  month: string
  /** Premier et dernier mois atteignables (AAAA-MM). */
  first: string
  last: string
  onChange: (month: string) => void
}

/** « ‹ novembre 2026 › » : passer d'un mois à l'autre. */
export default function MonthNav({ month, first, last, onChange }: Props) {
  return (
    <div className="month-nav">
      <button
        type="button"
        className="month-arrow"
        aria-label="Mois précédent"
        disabled={previousMonth(month) < first}
        onClick={() => onChange(previousMonth(month))}
      >
        <Chevron dir="left" size={20} />
      </button>
      <strong className="fr month-name">{label(month)}</strong>
      <button
        type="button"
        className="month-arrow"
        aria-label="Mois suivant"
        disabled={month >= last}
        onClick={() => onChange(nextMonth(month))}
      >
        <Chevron dir="right" size={20} />
      </button>
    </div>
  )
}
