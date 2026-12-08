import { addDays } from '../format'
import { monthStickers, type SeanceLog } from '../seanceReward'
import Sticker from './Sticker'
import { Cup } from './WeekStrip'

const KANJI = ['日', '月', '火', '水', '木', '金', '土']

/** Les sept derniers jours de séance (S7.9) : l'autocollant gagné, la tasse du repos, un rond vide aujourd'hui. Rien à toucher. */
export default function SeanceDays({ today, log }: { today: string; log: SeanceLog }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const count = monthStickers(log, today).length
  return (
    <div className="week-wrap">
      <ul className="week" lang="ja">
        {days.map((id) => {
          const [y, m, d] = id.split('-').map(Number)
          const sticker = log[id]
          return (
            <li key={id} className={id === today ? 'day today' : 'day'} aria-label={`${d}/${m}, ${sticker ? 'séance faite' : id < today ? 'repos' : 'pas encore de séance'}`}>
              <span className="day-kanji" aria-hidden="true">
                {KANJI[new Date(y, m - 1, d).getDay()]}
              </span>
              <span className="day-mark">{sticker ? <Sticker id={sticker} size={30} /> : id < today ? <Cup /> : <span className="day-dot" aria-hidden="true" />}</span>
            </li>
          )
        })}
      </ul>
      {count > 0 && (
        <p className="streak green-ink fr">
          {count} séance{count > 1 ? 's' : ''} ce mois-ci
        </p>
      )}
    </div>
  )
}
