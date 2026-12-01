import { useEffect, useMemo, useState } from 'react'
import { conjVerbs } from '../conj/basicVerbs'
import { FORMS, formInfo, type FormId } from '../conj/engine'
import { journalFaults } from '../conj/faults'
import {
  buildSession,
  conjStats,
  restoreVerbs,
  unlockAll,
  unlockedForms,
  unlockProgress,
  dueItems,
  formDue,
  pendingFaults,
  cardKey,
  EMPTY_CONJ,
  UNLOCK_RIGHT,
  UNLOCK_WINDOW,
  type ConjState,
  type JournalFault,
  type SessionItem,
  type UnlockProgress,
} from '../conj/srs'
import { listEntries, loadConj, saveConj, todayId } from '../db'
import { formatDayFr } from '../format'
import type { AnkiLibrary, Entry } from '../types'
import ConjSession from './ConjSession'
import ExerciseBlock from './ExerciseBlock'

const SERIES_SIZE = 10
/** Fautes montrées dans le bloc avant « … et N autres ». */
const FAULTS_SHOWN = 5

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

/** Les cartes que tes dernières corrections font passer devant (S9.2). */
function FromEntries({ faults }: { faults: JournalFault[] }) {
  if (faults.length === 0) return null
  const rest = faults.length - FAULTS_SHOWN
  return (
    <>
      <h3 className="sub fr">Tirées de tes entrées</h3>
      <ul className="point-list" lang="ja">
        {faults.slice(0, FAULTS_SHOWN).map((f) => (
          <li key={cardKey(f.verb, f.form)}>
            <span className="mark red-ink">△</span> {f.verb.ja}
            <span className="fr">
              {' '}
              — {formInfo(f.form).ja} · {formatDayFr(f.entryId)}
            </span>
          </li>
        ))}
        {rest > 0 && (
          <li className="fr" lang="fr">
            … et {rest} autre{s(rest)}
          </li>
        )}
      </ul>
    </>
  )
}

/** Entraînement à la conjugaison, avec les verbes de ton deck Anki. */
export default function ConjSection({ library }: { library: AnkiLibrary | null }) {
  const verbs = useMemo(() => conjVerbs(library), [library])
  const inDeck = useMemo(() => verbs.filter((v) => !v.base).length, [verbs])
  const [state, setState] = useState<ConjState | null>(null)
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const faults = useMemo(() => journalFaults(entries ?? [], verbs), [entries, verbs])
  const [session, setSession] = useState<{ kind: 'form' | 'group'; items: SessionItem[] } | null>(null)
  const today = todayId()

  useEffect(() => {
    void listEntries()
      .then(setEntries)
      .catch(() => setEntries([]))
  }, [])

  useEffect(() => {
    void loadConj()
      .then(setState)
      .catch(() => setState({ ...EMPTY_CONJ, cards: {}, recent: [], hidden: [] }))
  }, [session])

  if (!state || !entries) return null

  if (verbs.length === 0) {
    return (
      <ExerciseBlock id="conjugation" ja="活用" title="Conjugaison" summary="Importe ton deck Anki dans les réglages">
        <p className="fr empty">
          Aucun verbe repéré : importe ton deck Anki dans les réglages.
        </p>
      </ExerciseBlock>
    )
  }

  function start(kind: 'form' | 'group') {
    setSession({ kind, items: buildSession(state!, verbs, today, kind, SERIES_SIZE, Math.random, faults) })
  }

  if (session) {
    return (
      <ExerciseBlock id="conjugation" ja="活用" title="Conjugaison" summary="Série ouverte">
        <ConjSession
          key={session.items.map((i) => i.verb.ja + i.form).join()}
          items={session.items}
          onClose={() => setSession(null)}
          onAgain={() => start(session.kind)}
        />
      </ExerciseBlock>
    )
  }

  const stats = conjStats(state, verbs, today, faults)
  const dueForm = formDue(state, verbs, today, faults).length
  const dueGroup = dueItems(state, verbs, today, 'group').length
  const unlocked = new Set(unlockedForms(state))
  const progress = unlockProgress(state)

  async function update(next: ConjState) {
    setState(next)
    await saveConj(next).catch(() => undefined)
  }

  return (
    <ExerciseBlock id="conjugation" ja="活用" title="Conjugaison" summary={stats.due > 0 ? `${stats.due} à revoir aujourd'hui` : `${inDeck} verbes de ton deck`}>
      <p className="fr">
        {inDeck} verbes de ton deck · {stats.seen} carte{stats.seen > 1 ? 's' : ''} vue
        {stats.seen > 1 ? 's' : ''} · {stats.acquired} bien acquise{stats.acquired > 1 ? 's' : ''}
        {stats.due > 0 ? ` · ${stats.due} à revoir aujourd'hui` : ''}
      </p>
      <p className="fr empty">
        Formes débloquées :{' '}
        <span lang="ja">{formNames(FORMS.filter((f) => unlocked.has(f.id)).map((f) => f.id))}</span>.
      </p>
      {progress && <NextForms progress={progress} />}
      <FromEntries faults={pendingFaults(state, verbs, faults)} />
      <div className="actions">
        <button type="button" className="sketch primary" onClick={() => start('form')}>
          Mets-le à la forme…{dueForm > 0 ? ` (${dueForm})` : ''}
        </button>
        <button type="button" className="sketch" onClick={() => start('group')}>
          Quel groupe ?{dueGroup > 0 ? ` (${dueGroup})` : ''}
        </button>
      </div>
      {progress && (
        <p className="fr quiz-hide">
          <button type="button" className="link" onClick={() => void update(unlockAll(state))}>
            Tout débloquer maintenant
          </button>
        </p>
      )}

      {stats.groupRight + stats.groupWrong > 0 && (
        <p className="fr empty">
          Groupe reconnu : {stats.groupRight} fois sur {stats.groupRight + stats.groupWrong}.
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
                  — {r.wrong} erreur{r.wrong > 1 ? 's' : ''}, {r.right} réussite{r.right > 1 ? 's' : ''}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {state.hidden.length > 0 && (
        <p className="fr quiz-hide">
          {state.hidden.length} verbe{state.hidden.length > 1 ? 's' : ''} retiré
          {state.hidden.length > 1 ? 's' : ''} ·{' '}
          <button type="button" className="link" onClick={() => void update(restoreVerbs(state))}>
            les remettre
          </button>
        </p>
      )}
    </ExerciseBlock>
  )
}
