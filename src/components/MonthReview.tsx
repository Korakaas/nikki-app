import { useState } from 'react'
import { monthBars, monthReview, startMonth } from '../stats'
import type { Entry } from '../types'
import Block from './Block'
import MonthBars from './MonthBars'
import MonthNav from './MonthNav'

const KIND_FR: Record<string, string> = {
  particule: 'Particules',
  conjugaison: 'Conjugaison',
  vocabulaire: 'Vocabulaire',
  grammaire: 'Grammaire',
  registre: 'Registre',
  orthographe: 'Orthographe',
  naturel: 'Naturel',
}

/** Compare le mois choisi au mois d'avant : tout se calcule sur le téléphone, sans appel à l'API. */
export default function MonthReview({ entries, today }: { entries: Entry[]; today: string }) {
  const current = today.slice(0, 7)
  const first = entries.filter((e) => e.text.trim() !== '').map((e) => e.id.slice(0, 7)).sort()[0] ?? current
  // Du 1er au 7, on s'ouvre sur le mois qui vient de finir.
  const [month, setMonth] = useState(() => startMonth(entries, today))
  const data = monthReview(entries, month)
  const hasPrev = data.prev.days > 0
  const bars = monthBars(entries, month)

  const maxKind = Math.max(1, ...data.kinds.map((k) => Math.max(k.count, k.prev)))

  return (
    <Block role="write" ja="月" title="Bilan du mois" className="stat-block month-block">
      <MonthNav month={month} first={first} last={current} onChange={setMonth} />

      {data.days === 0 ? (
        <p className="fr empty">Aucune entrée ce mois-ci.</p>
      ) : (
        <>
          <MonthBars groups={bars.groups} hasPrev={bars.hasPrev} />

          {data.corrected < 2 && (
            <p className="fr empty">Peu d'entrées corrigées ce mois-ci : les chiffres de fautes sont fragiles.</p>
          )}

          {data.kinds.length > 0 && (
            <>
              <h3 className="sub fr sub-line">
                <span>Fautes par type</span>
                {hasPrev && <small>ce mois-ci / avant</small>}
              </h3>
              <ul className="bars month-bars">
                {data.kinds.map((k) => (
                  <li key={k.kind}>
                    <span className="bar-label fr">{KIND_FR[k.kind] ?? k.kind}</span>
                    <span className="bar-track">
                      <span className="bar red-bar" style={{ width: `${(k.count / maxKind) * 100}%` }} />
                    </span>
                    <span className="bar-count fr">
                      {k.count}
                      {hasPrev && <span className="muted"> / {k.prev}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {data.newlyGood.length > 0 && (
            <>
              <h3 className="sub fr sub-line">
                <span>Réussis pour la première fois</span>
              </h3>
              <ul className="point-list" lang="ja">
                {data.newlyGood.slice(0, 8).map((p) => (
                  <li key={p}>
                    <span className="mark green-ink">○</span> {p}
                  </li>
                ))}
              </ul>
            </>
          )}
          {data.recovered.length > 0 && (
            <>
              <h3 className="sub fr sub-line">
                <span>À revoir, puis réussis</span>
              </h3>
              <ul className="point-list" lang="ja">
                {data.recovered.slice(0, 8).map((p) => (
                  <li key={p}>
                    <span className="mark green-ink">↗</span> {p}
                  </li>
                ))}
              </ul>
            </>
          )}
          {data.stillReview.length > 0 && (
            <>
              <h3 className="sub fr sub-line">
                <span>Encore à revoir</span>
              </h3>
              <ul className="point-list" lang="ja">
                {data.stillReview.slice(0, 8).map((p) => (
                  <li key={p}>
                    <span className="mark red-ink">△</span> {p}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </Block>
  )
}
