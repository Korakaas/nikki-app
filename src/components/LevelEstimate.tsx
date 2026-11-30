import type { TextLevels } from '../types'

const AXES: { key: keyof TextLevels; label: string }[] = [
  { key: 'grammar', label: 'Grammaire' },
  { key: 'vocabulary', label: 'Vocabulaire' },
  { key: 'natural', label: 'Naturel' },
]

/** Niveau estimé de ce texte (S2.6), juste sous l'encouragement. Aucune comparaison avec la fois d'avant. */
export default function LevelEstimate({ levels }: { levels: TextLevels | null }) {
  return (
    <div className="levels">
      <h3 className="part">
        <span>目安</span>
        <span className="fr" lang="fr">
          Niveau de ce texte
        </span>
      </h3>
      {levels ? (
        <>
          <dl className="level-row" lang="fr">
            {AXES.map((a) => (
              <div key={a.key} className="level">
                <dt>{a.label}</dt>
                <dd>≈ {levels[a.key]}</dd>
              </div>
            ))}
          </dl>
          <p className="level-note fr" lang="fr">
            Un repère, pas un score officiel.
          </p>
        </>
      ) : (
        <p className="level-short fr" lang="fr">
          Pas assez de texte pour estimer un niveau cette fois.
        </p>
      )}
    </div>
  )
}
