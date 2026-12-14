import { addDays } from '../format'
import type { SeanceLog } from '../seanceReward'
import Sticker from './Sticker'

const KANJI = ['日', '月', '火', '水', '木', '金', '土']

interface Props {
  today: string
  selected: string
  written: Set<string>
  /** Autocollants d'entrée (S7.10), par jour. */
  stickers: SeanceLog
  /** Pages écrites ce mois-ci. */
  pages: number
  onSelect: (id: string) => void
}

/** Jour de repos (S7.7) : une petite tasse de thé, à la place d'un rond vide. */
export function Cup() {
  return (
    <svg className="day-rest" viewBox="0 0 28 26" aria-hidden="true">
      <path className="cup" d="M5 11h15v5c0 4-3 7-7.5 7S5 20 5 16z" />
      <path d="M20 13c5-1 5 6-1 6" />
      <path d="M10 7c-2-2 2-3 0-5M15 7c-2-2 2-3 0-5" />
    </svg>
  )
}

/** Les sept derniers jours : l'autocollant gagné quand une entrée existe (S7.13), sinon un rond plein ; tasse pour un jour de repos, rond vide aujourd'hui. */
export default function WeekStrip({ today, selected, written, stickers, pages, onSelect }: Props) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  return (
    <div className="week-wrap">
      <ul className="week" lang="ja">
        {days.map((id) => {
          const [y, m, d] = id.split('-').map(Number)
          const weekday = KANJI[new Date(y, m - 1, d).getDay()]
          const done = written.has(id)
          const rest = !done && id < today
          const sticker = done ? stickers[id] : undefined
          return (
            <li key={id}>
              <button
                type="button"
                className={[
                  'day',
                  done ? 'done' : '',
                  id === selected ? 'selected' : '',
                  id === today ? 'today' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-label={`${d}/${m}${done ? ', entrée écrite' : rest ? ', repos' : ', pas encore d’entrée'}`}
                aria-current={id === selected ? 'date' : undefined}
                onClick={() => onSelect(id)}
              >
                <span className="day-kanji" aria-hidden="true">
                  {weekday}
                </span>
                <span className={sticker ? 'day-mark has-sticker' : 'day-mark'}>
                  {sticker ? <Sticker id={sticker} size={30} /> : rest ? <Cup /> : <span className="day-dot" aria-hidden="true" />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {pages > 0 && (
        <p className="streak green-ink" lang="fr">
          {pages} page{pages > 1 ? 's' : ''} ce mois-ci
        </p>
      )}
    </div>
  )
}
