import { useMemo } from 'react'
import { FORMS, type FormId, type Verb } from '../conj/engine'
import { journalFaults } from '../conj/faults'
import {
  conjStats,
  restoreVerbs,
  unlockAll,
  unlockedForms,
  unlockProgress,
  UNLOCK_RIGHT,
  UNLOCK_WINDOW,
  type ConjState,
  type UnlockProgress,
} from '../conj/srs'
import { todayId } from '../db'
import type { Entry } from '../types'
import ExerciseBlock from './ExerciseBlock'

/** Série de 10 cartes : sert à dire « environ N séries » avant les prochaines formes. */
const SERIES_SIZE = 10

const formNames = (ids: FormId[]) => ids.map((id) => FORMS.find((f) => f.id === id)!.ja).join('、')

const s = (n: number) => (n > 1 ? 's' : '')

/** Les formes du palier suivant, et le chemin qui reste (S9.5). Rien n'est présenté comme un échec. */
function NextForms({ progress }: { progress: UnlockProgress }) {
  const { forms, needed, right, answered } = progress
  const done = UNLOCK_WINDOW - needed
  const series = Math.ceil(needed / SERIES_SIZE)
  return (
    <>
      <h3 className="sub fr">Prochaines formes</h3>
      <p lang="ja">{formNames(forms)}</p>
      <div
        className="progress"
        role="progressbar"
        aria-label="Avancée vers les prochaines formes"
        aria-valuemin={0}
        aria-valuemax={UNLOCK_WINDOW}
        aria-valuenow={done}
      >
        <span style={{ width: `${(done / UNLOCK_WINDOW) * 100}%` }} />
      </div>
      <p className="fr">
        Au plus tôt dans {needed} bonne{s(needed)} réponse{s(needed)} (environ {series} série{s(series)}).
      </p>
      <p className="fr empty">
        {answered > 0 &&
          `${right} juste${s(right)} sur ${answered === 1 ? 'ta dernière réponse' : `tes ${answered} dernières réponses`}. `}
        Il faut {UNLOCK_WINDOW} réponses, dont {UNLOCK_RIGHT} justes.
      </p>
    </>
  )
}

interface Props {
  state: ConjState
  verbs: Verb[]
  entries: Entry[]
  /** Appelé avec le nouvel état : la séance le garde et l'enregistre. */
  onChange: (next: ConjState) => void
}

/**
 * « Ma conjugaison » (S18.26) : ce que l'ancien bloc Conjugaison montrait en plus des questions —
 * les formes débloquées, la progression vers les suivantes, les verbes qui résistent, les verbes retirés.
 * Replié par défaut, sous le parcours de la séance du jour.
 */
export default function ConjProgress({ state, verbs, entries, onChange }: Props) {
  const today = todayId()
  const faults = useMemo(() => journalFaults(entries, verbs), [entries, verbs])
  const inDeck = useMemo(() => verbs.filter((v) => !v.base).length, [verbs])
  const stats = conjStats(state, verbs, today, faults)
  const unlocked = new Set(unlockedForms(state))
  const progress = unlockProgress(state)

  return (
    <ExerciseBlock
      id="conjugation"
      ja="活用"
      title="Ma conjugaison"
      summary={progress ? `${UNLOCK_WINDOW - progress.needed} sur ${UNLOCK_WINDOW} vers les prochaines formes` : `${inDeck} verbes de ton deck`}
    >
      <p className="fr">
        {inDeck} verbes de ton deck · {stats.seen} carte{s(stats.seen)} vue{s(stats.seen)} · {stats.acquired} bien acquise
        {s(stats.acquired)}
      </p>
      <p className="fr empty">
        Formes débloquées :{' '}
        <span lang="ja">{formNames(FORMS.filter((f) => unlocked.has(f.id)).map((f) => f.id))}</span>.
      </p>
      {progress && <NextForms progress={progress} />}
      {progress && (
        <p className="fr quiz-hide">
          <button type="button" className="link" onClick={() => onChange(unlockAll(state))}>
            Tout débloquer maintenant
          </button>
        </p>
      )}

      {stats.resistant.length > 0 && (
        <>
          <h3 className="sub fr">Verbes qui résistent</h3>
          <ul className="point-list" lang="ja">
            {stats.resistant.map((r) => (
              <li key={r.verb.ja}>
                <span className="mark red-ink">△</span> {r.verb.ja}
                {r.verb.reading !== r.verb.ja && <span className="fr"> ({r.verb.reading})</span>}
                <span className="fr">
                  {' '}
                  — {r.wrong} erreur{s(r.wrong)}, {r.right} réussite{s(r.right)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {state.hidden.length > 0 && (
        <p className="fr quiz-hide">
          {state.hidden.length} verbe{s(state.hidden.length)} retiré{s(state.hidden.length)} ·{' '}
          <button type="button" className="link" onClick={() => onChange(restoreVerbs(state))}>
            les remettre
          </button>
        </p>
      )}
    </ExerciseBlock>
  )
}
