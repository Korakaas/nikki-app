import { useState } from 'react'
import { formatStats } from '../stats'
import type { Entry } from '../types'
import Block from './Block'
import MonthNav from './MonthNav'

/** Les entrées du mois par format d'écriture (S5.4c) : ni note, ni objectif, ni format manquant. */
export default function FormatMonth({ entries, today }: { entries: Entry[]; today: string }) {
  const current = today.slice(0, 7)
  const first = entries.filter((e) => e.text.trim() !== '').map((e) => e.id.slice(0, 7)).sort()[0] ?? current
  const [month, setMonth] = useState(current)
  const rows = formatStats(entries, month)
  const max = Math.max(1, ...rows.map((r) => r.count))

  return (
    <Block role="write" ja="形" title="Formats du mois" className="stat-block format-month">
      <MonthNav month={month} first={first} last={current} onChange={setMonth} />
      {rows.length === 0 ? (
        <p className="fr">{month === current ? "Rien d'écrit ce mois-ci pour l'instant." : "Rien d'écrit ce mois-là."}</p>
      ) : (
        <ul className="format-bars">
          {rows.map((r) => (
            <li key={r.id}>
              <span className="format-name">
                <span lang="ja">{r.ja}</span> <span className="fr">{r.fr}</span>
              </span>
              <span className="format-track">
                <span className="format-bar" style={{ width: `${(r.count / max) * 100}%` }} />
              </span>
              <span className="bar-count fr">{r.count}</span>
            </li>
          ))}
        </ul>
      )}
    </Block>
  )
}
