import { useEffect, useState } from 'react'
import Block from './Block'
import Stamp from './Stamp'
import Sticker from './Sticker'
import { CAP_KINDS, CAP_MAX, DEFAULT_TARGET, capDoneText, capHeadline, capProgress, type Cap, type CapKind, type CapProgress } from '../cap'
import { loadCap, loadEntryRewards, loadSeanceLog, saveCap } from '../db'
import type { SeanceLog } from '../seanceReward'
import type { Entry } from '../types'

/** Ce qui est dit pour chaque type de cap quand on choisit : avant et après le nombre. */
const ROW: Record<CapKind, string> = {
  write: 'Écrire … jours',
  seances: 'Faire … séances d’exercices',
  correct: 'Corriger … entrées',
}

export interface CapDraft {
  kind: CapKind
  targets: Record<CapKind, number>
}

interface ViewProps {
  mode: 'none' | 'choosing' | 'active'
  cap: Cap | null
  progress: CapProgress | null
  draft: CapDraft
  onStart: () => void
  onPick: (kind: CapKind) => void
  onStep: (kind: CapKind, delta: number) => void
  onConfirm: () => void
  onLater: () => void
  onRemove: () => void
}

/** « Mon cap » (S7.5) : ce qui s'affiche, sans rien savoir d'où viennent les données. */
export function CapView({ mode, cap, progress, draft, onStart, onPick, onStep, onConfirm, onLater, onRemove }: ViewProps) {
  const title = mode === 'choosing' ? 'Un cap pour la semaine' : 'Mon cap'
  return (
    <Block role="write" ja="志" title={title} className="stat-block cap-block">
      {mode === 'none' && (
        <>
          <p className="fr">Pas de cap en ce moment. Tu peux t’en donner un si tu en as envie.</p>
          <div className="cap-actions">
            <button type="button" className="sketch" onClick={onStart}>
              Me donner un cap
            </button>
          </div>
        </>
      )}

      {mode === 'choosing' && (
        <>
          <p className="fr">Une seule chose à la fois, comme tu veux.</p>
          <div role="radiogroup" aria-label="Type de cap" className="cap-rows">
            {CAP_KINDS.map((kind) => {
              const on = draft.kind === kind
              return (
                <div
                  key={kind}
                  role="radio"
                  aria-checked={on}
                  tabIndex={0}
                  className={on ? 'cap-row on' : 'cap-row'}
                  onClick={() => onPick(kind)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault()
                      onPick(kind)
                    }
                  }}
                >
                  <span className="fr cap-row-label">{ROW[kind]}</span>
                  <span className="cap-step">
                    <button
                      type="button"
                      className="cap-step-btn"
                      aria-label={`${ROW[kind]} : un de moins`}
                      disabled={draft.targets[kind] <= 1}
                      onClick={(e) => {
                        e.stopPropagation()
                        onStep(kind, -1)
                      }}
                    >
                      −
                    </button>
                    <b className="cap-num">{draft.targets[kind]}</b>
                    <button
                      type="button"
                      className="cap-step-btn"
                      aria-label={`${ROW[kind]} : un de plus`}
                      disabled={draft.targets[kind] >= CAP_MAX}
                      onClick={(e) => {
                        e.stopPropagation()
                        onStep(kind, 1)
                      }}
                    >
                      +
                    </button>
                  </span>
                </div>
              )
            })}
          </div>
          <p className="fr cap-hint">Facultatif : tu peux le retirer à tout moment.</p>
          <div className="cap-actions cap-actions-split">
            <button type="button" className="sketch" onClick={onConfirm}>
              Choisir ce cap
            </button>
            <button type="button" className="cap-link" onClick={onLater}>
              Plus tard
            </button>
          </div>
        </>
      )}

      {mode === 'active' && cap && progress && (
        <>
          {progress.reached ? (
            <div className="cap-reached">
              <p className="fr">Cap atteint : {capDoneText(cap)}.</p>
              <span className="cap-stamp">
                <Stamp kind="hanamaru" size={58} tilt={-8} />
              </span>
            </div>
          ) : (
            <p className="fr cap-headline">{capHeadline(cap, progress)}</p>
          )}
          <div className="cap-slots" role="img" aria-label={`${Math.min(progress.count, progress.target)} sur ${progress.target}`}>
            {progress.slots.map((slot, i) =>
              slot ? (
                slot.sticker ? (
                  <span key={i} className="cap-slot has-sticker">
                    <Sticker id={slot.sticker} size={30} />
                  </span>
                ) : (
                  <span key={i} className="cap-slot dot" />
                )
              ) : (
                <span key={i} className="cap-slot empty" />
              ),
            )}
          </div>
          <div className="cap-foot">
            {!progress.reached && <span className="fr cap-count">{`${Math.min(progress.count, progress.target)} sur ${progress.target}`}</span>}
            <button type="button" className="cap-link" onClick={onRemove}>
              Retirer ce cap
            </button>
          </div>
        </>
      )}
    </Block>
  )
}

interface Props {
  entries: Entry[]
  today: string
}

/** « Mon cap » en haut de Stats → Progrès : le cap choisi, rangé sur le téléphone, et ce qui est déjà fait cette semaine. */
export default function CapBlock({ entries, today }: Props) {
  const [cap, setCap] = useState<Cap | null | undefined>(undefined)
  const [seances, setSeances] = useState<SeanceLog>({})
  const [rewards, setRewards] = useState<SeanceLog>({})
  const [choosing, setChoosing] = useState(false)
  const [draft, setDraft] = useState<CapDraft>({ kind: 'write', targets: { ...DEFAULT_TARGET } })

  useEffect(() => {
    void loadCap()
      .then(setCap)
      .catch(() => setCap(null))
    void loadSeanceLog()
      .then(setSeances)
      .catch(() => setSeances({}))
    void loadEntryRewards()
      .then(setRewards)
      .catch(() => setRewards({}))
  }, [])

  if (cap === undefined) return null

  const mode = choosing ? 'choosing' : cap ? 'active' : 'none'
  const progress = cap ? capProgress(cap, { entries, seances, rewards }, today) : null

  function change(next: Cap | null) {
    setCap(next)
    void saveCap(next).catch(() => undefined)
  }

  return (
    <CapView
      mode={mode}
      cap={cap}
      progress={progress}
      draft={draft}
      onStart={() => {
        setDraft({ kind: 'write', targets: { ...DEFAULT_TARGET } })
        setChoosing(true)
      }}
      onPick={(kind) => setDraft((d) => ({ ...d, kind }))}
      onStep={(kind, delta) =>
        setDraft((d) => ({ kind, targets: { ...d.targets, [kind]: Math.min(CAP_MAX, Math.max(1, d.targets[kind] + delta)) } }))
      }
      onConfirm={() => {
        change({ kind: draft.kind, target: draft.targets[draft.kind] })
        setChoosing(false)
      }}
      onLater={() => setChoosing(false)}
      onRemove={() => change(null)}
    />
  )
}
