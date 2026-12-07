import { useState } from 'react'
import type { BarGroup } from '../stats'

/**
 * Le mois d'un coup d'œil (S12.4) : pour chaque chiffre, deux barres verticales, ce mois-ci (vert) et avant (gris).
 * Chaque groupe a sa propre échelle ; jamais de rouge ni de flèche. Un tap sur un groupe montre son nom complet.
 */
export default function MonthBars({ groups, hasPrev }: { groups: BarGroup[]; hasPrev: boolean }) {
  const [picked, setPicked] = useState<BarGroup['id'] | null>(null)
  const chosen = groups.find((g) => g.id === picked) ?? null
  const note = [
    groups.some((g) => g.id === 'words') && 'Mots du jour : part employée.',
    groups.some((g) => g.id === 'faults') && 'Fautes : pour 100 caractères.',
    'Chaque chiffre a sa propre échelle.',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="mbars fr">
      <div className="mbars-legend">
        <span className="mbars-key now">ce mois-ci</span>
        {hasPrev && <span className="mbars-key was">avant</span>}
      </div>
      <div className="mbars-chart" role="group" aria-label="Ce mois-ci et le mois d'avant">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            className={`mbars-col${picked === g.id ? ' on' : ''}`}
            aria-pressed={picked === g.id}
            aria-label={`${g.full} : ${g.nowText}${g.prevText !== null ? `, avant : ${g.prevText}` : ''}`}
            onClick={() => setPicked(picked === g.id ? null : g.id)}
          >
            <span className="mbars-pair">
              <span className="mbars-bar">
                <i className="mbars-val">{g.nowText}</i>
                <b className="mbars-fill now" style={{ height: `${Math.max(3, g.nowHeight * 1.5)}px` }} />
              </span>
              {g.prevText !== null && g.prevHeight !== null && (
                <span className="mbars-bar">
                  <i className="mbars-val was">{g.prevText}</i>
                  <b className="mbars-fill was" style={{ height: `${Math.max(3, g.prevHeight * 1.5)}px` }} />
                </span>
              )}
            </span>
            <span className="mbars-label">{g.label}</span>
          </button>
        ))}
      </div>
      {chosen && (
        <p className="mbars-full" aria-live="polite">
          {chosen.full} : <b>{chosen.nowText}</b>
          {chosen.prevText !== null && <> (avant : {chosen.prevText})</>}
        </p>
      )}
      <p className="mbars-note">{note}</p>
    </div>
  )
}
