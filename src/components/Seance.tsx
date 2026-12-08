import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { adjFormInfo, explainAdj, judgeAdj, conjugateAdj, type AdjItem } from '../conj/adjectives'
import { explain, formInfo, judgeAnswer } from '../conj/engine'
import { conjVerbs } from '../conj/basicVerbs'
import ConjProgress from './ConjProgress'
import { answerCard, cardKey, type ConjState, type SessionItem } from '../conj/srs'
import { loadConj, loadQuizHistory, loadReviews, loadSeance, loadSeanceLog, saveConj, saveQuizHistory, saveSeance, saveSeanceLog, todayId } from '../db'
import { Jp } from '../furigana'
import { checkFill, type FillQuestion } from '../grammarFill'
import { recordAnswer as recordQuiz, type QuizHistory } from '../quiz'
import {
  addWin, finishStage, isFinished, newSeance, nextStage, recordAnswer, STAGES, stageStatus, totalQuestions,
  type SeanceState, type StageId,
} from '../seance'
import { buildStage, planSizes, type SeanceContext, type SeanceQuestion } from '../seanceBuild'
import { addSeanceDay, type SeanceLog, type StickerId } from '../seanceReward'
import { winOf } from '../seanceWin'
import { SITUATION_FR, type Situation } from '../teiru'
import { transitivityLinks } from '../transitivity'
import { difficultyOf, type AnkiLibrary, type Entry, type Settings } from '../types'
import { Expected, FamiliarNote, FaultNote, VerdictLine } from './ConjSession'
import QuizCard from './QuizCard'
import SeanceDays from './SeanceDays'
import SeanceEnd from './SeanceEnd'
import SelfCheckCard from './SelfCheckCard'
import Stamp from './Stamp'

interface Props {
  entries: Entry[]
  library: AnkiLibrary | null
  settings: Settings
  /** Verbes de ton deck (pour les proposer un peu plus souvent). */
  deck: Set<string>
}

const STAGE_FR: Record<StageId, string> = Object.fromEntries(STAGES.map((s) => [s.id, s.fr])) as Record<StageId, string>

/** Après une mauvaise réponse : on retape la bonne pour la retenir. « Passer » reste toujours possible. */
function Retype({ check, onDone }: { check: (raw: string) => boolean; onDone: () => void }) {
  const [typed, setTyped] = useState('')
  const [tried, setTried] = useState(false)
  return (
    <form
      className="seance-retype"
      onSubmit={(e) => {
        e.preventDefault()
        if (check(typed)) onDone()
        else setTried(true)
      }}
    >
      <label className="fr" htmlFor="seance-retype">
        Retape la bonne réponse pour la retenir
      </label>
      <input
        id="seance-retype"
        className="conj-input"
        lang="ja"
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
      />
      {tried && <p className="fr fix-why">Pas tout à fait : regarde la réponse juste au-dessus.</p>}
      <div className="actions">
        <button type="submit" className="sketch primary" disabled={typed.trim() === ''}>
          Vérifier
        </button>
        <button type="button" className="link" onClick={onDone}>
          Passer
        </button>
      </div>
    </form>
  )
}

/** Mot + forme demandée, avec un indice sur demande (lecture, sens, nom de la forme). */
function ConjCard({
  item,
  onAnswer,
  onNext,
  nextLabel,
}: {
  item: SessionItem
  onAnswer: (right: boolean) => void
  onNext: () => void
  nextLabel: string
}) {
  const [typed, setTyped] = useState('')
  const [hint, setHint] = useState(false)
  const [result, setResult] = useState<{ right: boolean; familiar?: string } | null>(null)
  const [retyped, setRetyped] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const form = item.form as Exclude<SessionItem['form'], 'group'>
  const info = formInfo(form)
  const verb = item.verb

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function submit(raw: string) {
    if (result !== null) return
    const verdict = judgeAnswer(verb, form, raw)
    const right = verdict !== 'wrong'
    setResult({ right, familiar: verdict === 'familiar' ? raw : undefined })
    onAnswer(right)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  const needsRetype = result !== null && !result.right && !retyped
  return (
    <div className="seance-card">
      <p className="fr quiz-count">Conjugaison{item.fault ? ' · tirée de ton journal' : ''}</p>
      <div className="seance-mid">
        <span className="seance-verb" lang="ja">
          {verb.ja}
        </span>
        <span className="seance-form" lang="ja">
          {info.ja}
        </span>
        {result === null && !hint && (
          <button type="button" className="link seance-hintlink fr" onClick={() => setHint(true)}>
            Un indice
          </button>
        )}
        {(hint || result !== null) && (
          <p className="seance-hint fr">
            <span lang="ja">{verb.reading && verb.reading !== verb.ja ? verb.reading : verb.ja}</span> · {verb.fr}
            <br />
            {info.fr}
          </p>
        )}
      </div>
      <form
        className="conj-form"
        onSubmit={(e) => {
          e.preventDefault()
          submit(typed)
        }}
      >
        <input
          ref={inputRef}
          className="conj-input"
          lang="ja"
          inputMode="text"
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          placeholder="ta réponse"
          aria-label="Ta réponse en japonais"
          value={typed}
          readOnly={result !== null}
          onChange={(e) => setTyped(e.target.value)}
        />
        {result === null && (
          <div className="actions quiz-actions">
            <button type="button" className="sketch" onClick={() => submit('')}>
              Je ne sais pas
            </button>
            <button type="submit" className="sketch primary" disabled={typed.trim() === ''}>
              Vérifier
            </button>
          </div>
        )}
      </form>
      {result !== null && (
        <div className="quiz-result">
          <VerdictLine right={result.right} familiar={result.familiar} />
          <Expected verb={verb} form={item.form} />
          <FamiliarNote verb={verb} typed={result.familiar} />
          <p className="fix-why fr">{explain(verb, form)}</p>
          <FaultNote fault={item.fault} />
          {needsRetype ? (
            <Retype check={(raw) => judgeAnswer(verb, form, raw) !== 'wrong'} onDone={() => setRetyped(true)} />
          ) : (
            <div className="actions">
              <button type="button" className="sketch primary" autoFocus onClick={onNext}>
                {nextLabel}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/** Adjectif + forme demandée, avec un indice sur demande (lecture, sens, nom de la forme). */
function AdjCard({
  item,
  onAnswer,
  onNext,
  nextLabel,
}: {
  item: AdjItem
  onAnswer: (right: boolean) => void
  onNext: () => void
  nextLabel: string
}) {
  const [typed, setTyped] = useState('')
  const [hint, setHint] = useState(false)
  const [result, setResult] = useState<boolean | null>(null)
  const [retyped, setRetyped] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { adj, form } = item
  const info = adjFormInfo(form)
  const expected = conjugateAdj(adj, form)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function submit(raw: string) {
    if (result !== null) return
    const right = judgeAdj(adj, form, raw) === 'right'
    setResult(right)
    onAnswer(right)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  const needsRetype = result === false && !retyped
  return (
    <div className="seance-card">
      <p className="fr quiz-count">Adjectifs{item.fault ? ' · tirée de ton journal' : ''}</p>
      <div className="seance-mid">
        <span className="seance-verb" lang="ja">
          {adj.ja}
        </span>
        <span className="seance-form">{info.short}</span>
        {result === null && !hint && (
          <button type="button" className="link seance-hintlink fr" onClick={() => setHint(true)}>
            Un indice
          </button>
        )}
        {(hint || result !== null) && (
          <p className="seance-hint fr">
            <span lang="ja">{adj.reading}</span> · {adj.fr}
            <br />
            {adj.type === 'i' ? 'い-adjectif' : 'な-adjectif'} · {info.fr}
          </p>
        )}
      </div>
      <form
        className="conj-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (typed.trim() !== '') submit(typed)
        }}
      >
        <input
          ref={inputRef}
          className="conj-input"
          lang="ja"
          inputMode="text"
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          placeholder="ta réponse"
          aria-label="Ta réponse en japonais"
          value={typed}
          readOnly={result !== null}
          onChange={(e) => setTyped(e.target.value)}
        />
        {result === null && (
          <div className="actions quiz-actions">
            <button type="button" className="sketch" onClick={() => submit('')}>
              Je ne sais pas
            </button>
            <button type="submit" className="sketch primary" disabled={typed.trim() === ''}>
              Vérifier
            </button>
          </div>
        )}
      </form>
      {result !== null && (
        <div className="quiz-result">
          <p className={result ? 'green-ink' : 'red-ink'}>
            <span className="fr">{result ? 'Bien joué !' : 'Pas tout à fait.'}</span>{' '}
            <span lang="ja">{expected.ja}</span>
            {expected.reading !== expected.ja && (
              <span lang="ja" className="muted">
                {' '}
                （{expected.reading}）
              </span>
            )}
          </p>
          <p className="fix-why fr">{explainAdj(adj, form)}</p>
          <FaultNote fault={item.fault} />
          {needsRetype ? (
            <Retype check={(raw) => judgeAdj(adj, form, raw) === 'right'} onDone={() => setRetyped(true)} />
          ) : (
            <div className="actions">
              <button type="button" className="sketch primary" autoFocus onClick={onNext}>
                {nextLabel}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/** Une phrase à trous (point du jour), à écrire au clavier japonais. */
function FillCard({
  question: q,
  furigana,
  onAnswer,
  onNext,
  nextLabel,
}: {
  question: FillQuestion
  furigana: Settings['furiganaFrom']
  onAnswer: (right: boolean) => void
  onNext: () => void
  nextLabel: string
}) {
  const [typed, setTyped] = useState('')
  const [hinted, setHinted] = useState(false)
  const [result, setResult] = useState<boolean | null>(null)
  const [retyped, setRetyped] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function submit(raw: string) {
    if (result !== null) return
    const good = checkFill(q, raw)
    setResult(good)
    // Avec l'indice, une bonne réponse compte comme « à revoir » : le point reviendra (comme avant).
    onAnswer(good && !hinted)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  const needsRetype = result === false && !retyped
  return (
    <div className="seance-card">
      <p className="fr quiz-count">Point du jour</p>
      <div className="fill-point">
        <span className="fill-level">{q.level}</span>
        <span className="fr">{q.meaning}</span>
      </div>
      <p className="fill-frame" lang="ja">
        <Jp text={q.frame} furigana={furigana} />
      </p>
      <p className="fill-fr fr">{q.fr}</p>
      {result === null && !hinted && (
        <button type="button" className="link seance-hintlink fr" onClick={() => setHinted(true)}>
          Un indice
        </button>
      )}
      {hinted && result === null && (
        <p className="fill-hint fr">
          Le point : <span lang="ja">{q.pattern}</span>
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (typed.trim() !== '') submit(typed)
        }}
      >
        <input
          ref={inputRef}
          className="conj-input"
          type="text"
          lang="ja"
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          placeholder="ta réponse"
          aria-label="Ta réponse"
          value={typed}
          readOnly={result !== null}
          onChange={(e) => setTyped(e.target.value)}
        />
        {result === null && (
          <div className="actions quiz-actions">
            <button type="button" className="sketch" onClick={() => submit('')}>
              Je ne sais pas
            </button>
            <button type="submit" className="sketch primary" disabled={typed.trim() === ''}>
              Vérifier
            </button>
          </div>
        )}
      </form>
      {result !== null && (
        <div className="quiz-result">
          <p className={result ? 'green-ink' : 'red-ink'}>
            <span className="fr">{result ? 'Bien joué !' : 'Pas tout à fait.'}</span>{' '}
            <span lang="ja">
              <Jp text={q.full} furigana={furigana} />
            </span>
          </p>
          <p className="fix-why fr">
            {q.pattern} : {q.meaning}
          </p>
          {needsRetype ? (
            <Retype check={(raw) => checkFill(q, raw)} onDone={() => setRetyped(true)} />
          ) : (
            <div className="actions">
              <button type="button" className="sketch primary" autoFocus onClick={onNext}>
                {nextLabel}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * La séance du jour : l'appli compose un parcours (une étape par exercice, 3 à 5 questions chacune) ;
 * on appuie sur « Commencer » et on se laisse guider. Chaque réponse est gardée tout de suite : on peut quitter
 * à tout moment et « Continuer » reprend où on en était. Rien n'est noté, rien ne casse.
 */
export default function Seance({ entries, library, settings, deck }: Props) {
  const today = todayId()
  const [ready, setReady] = useState(false)
  const [state, setStateRaw] = useState<SeanceState | null>(null)
  const stateRef = useRef<SeanceState | null>(null)
  const [phase, setPhase] = useState<'overview' | 'run' | 'end'>('overview')
  const [log, setLog] = useState<SeanceLog>({})
  const logRef = useRef<SeanceLog>({})
  const [reward, setReward] = useState<{ sticker: StickerId; isNew: boolean } | null>(null)
  const [questions, setQuestions] = useState<SeanceQuestion[]>([])
  const [qi, setQi] = useState(0)
  const [position, setPosition] = useState(1)
  const [busy, setBusy] = useState(false)
  const history = useRef<QuizHistory>({})
  const conj = useRef<ConjState | null>(null)
  // « Ma conjugaison » lit la ref au dessin ; ce compteur la fait redessiner quand on change l'état depuis l'écran d'arrivée.
  const [, redraw] = useState(0)
  const focus = useRef<SeanceContext['focus']>(null)
  const rounds = useRef(0)
  const verbs = useMemo(() => conjVerbs(library), [library])
  const links = useMemo(() => transitivityLinks(entries), [entries])
  const furigana = settings.furiganaFrom

  function setState(next: SeanceState | null) {
    stateRef.current = next
    setStateRaw(next)
    if (next) void saveSeance(next).catch(() => undefined)
  }

  /** Le jour compte : un autocollant, un seul par jour. */
  function markDay(day: string) {
    const done = addSeanceDay(logRef.current, day)
    logRef.current = done.log
    setLog(done.log)
    if (done.isNew) void saveSeanceLog(done.log).catch(() => undefined)
    return done
  }

  useEffect(() => {
    let alive = true
    void (async () => {
      const [saved, h, c, reviews, days] = await Promise.all([
        loadSeance(today).catch(() => null),
        loadQuizHistory().catch(() => ({}) as QuizHistory),
        verbs.length > 0 ? loadConj().catch(() => null) : Promise.resolve(null),
        loadReviews().catch(() => []),
        loadSeanceLog().catch(() => ({}) as SeanceLog),
      ])
      if (!alive) return
      history.current = h
      conj.current = c
      focus.current = reviews[0]?.focus ?? null
      // Pas encore commencée : on montre le parcours d'aujourd'hui d'après ce qui existe maintenant (sans le garder).
      const started = saved !== null && saved.plan.some((p) => p.answered > 0)
      const shown = started ? saved : newSeance(today, planSizes(context()))
      stateRef.current = shown
      setStateRaw(shown)
      logRef.current = days
      setLog(days)
      // Séance du jour déjà finie avant cette mise à jour : elle compte aussi.
      if (started && isFinished(shown)) markDay(today)
      setReady(true)
    })()
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today])

  // Pendant les questions, l'écran est entièrement à la question : la barre d'onglets s'efface.
  useEffect(() => {
    if (phase === 'overview') return
    document.body.classList.add('seance-run')
    return () => document.body.classList.remove('seance-run')
  }, [phase])

  function context(): SeanceContext {
    return {
      entries,
      library,
      verbs,
      deck,
      links,
      history: history.current,
      conj: conj.current,
      difficulty: difficultyOf(settings),
      focus: focus.current,
      today,
      now: Date.now(),
      nonce: rounds.current > 0 ? `#s${rounds.current}` : '',
    }
  }

  function answeredTotal(s: SeanceState): number {
    return s.plan.reduce((n, p) => n + p.answered, 0)
  }

  /** Entre dans la prochaine étape non finie ; revient à l'aperçu quand tout est fait. */
  function enterStage() {
    let s = stateRef.current
    while (s) {
      const next = nextStage(s)
      if (!next) break
      const list = buildStage(next.id, next.remaining, context())
      if (list.length === 0) {
        // Plus rien à poser dans cette étape : elle est terminée, on passe à la suivante.
        s = finishStage(s, next.id)
        setState(s)
        continue
      }
      setQuestions(list)
      setQi(0)
      setPosition(answeredTotal(s) + 1)
      setPhase('run')
      return
    }
    if (s && s.plan.length > 0) {
      const done = markDay(s.day)
      setReward({ sticker: done.sticker, isNew: done.isNew })
      setPhase('end')
      return
    }
    setPhase('overview')
  }

  async function begin() {
    if (busy) return
    setBusy(true)
    // Une séance refaite le même jour repart d'un parcours neuf.
    const current = stateRef.current
    const fresh = current !== null && current.plan.length > 0 && isFinished(current)
    if (fresh) rounds.current += 1
    if (!current || current.plan.length === 0 || fresh) setState(newSeance(today, planSizes(context())))
    else setState(current)
    setBusy(false)
    enterStage()
  }

  function onAnswer(q: SeanceQuestion, right: boolean) {
    const s = stateRef.current
    if (s) {
      // Avant de noter la réponse : l'historique dit encore si elle avait été ratée.
      const win = right ? winOf(q, history.current, conj.current) : null
      const counted = recordAnswer(s, q.kind)
      setState(win ? addWin(counted, win) : counted)
    }
    if (q.kind === 'conjugation') {
      const base = conj.current
      if (base) {
        conj.current = answerCard(base, cardKey(q.item.verb, q.item.form), right, today)
        void saveConj(conj.current).catch(() => undefined)
      } else {
        void loadConj()
          .then((b) => {
            conj.current = answerCard(b, cardKey(q.item.verb, q.item.form), right, today)
            return saveConj(conj.current)
          })
          .catch(() => undefined)
      }
      return
    }
    const key =
      q.kind === 'errors'
        ? q.fault.key
        : q.kind === 'point'
          ? q.question.key
          : q.kind === 'adjective'
            ? q.item.key
            : q.question.item.key
    history.current = recordQuiz(history.current, key, right)
    void saveQuizHistory(history.current).catch(() => undefined)
  }

  function next() {
    if (qi + 1 < questions.length) {
      setQi(qi + 1)
      setPosition(answeredTotal(stateRef.current ?? { day: today, plan: [] }) + 1)
      return
    }
    // Fin des questions de l'étape (même s'il y en avait moins que prévu) : étape faite.
    const s = stateRef.current
    const stage = questions[0]?.kind
    if (s && stage) setState(finishStage(s, stage))
    enterStage()
  }

  if (!ready) return null

  if (phase === 'end' && state && reward) {
    return <SeanceEnd day={state.day} wins={state.wins ?? []} log={log} sticker={reward.sticker} isNew={reward.isNew} onClose={() => setPhase('overview')} />
  }

  const total = state ? totalQuestions(state) : 0
  const finished = state !== null && state.plan.length > 0 && isFinished(state)
  const started = state !== null && state.plan.some((p) => p.answered > 0)

  if (phase === 'run' && questions[qi]) {
    const q = questions[qi]
    const isLastOfStage = qi + 1 >= questions.length
    // « Terminer » sur la dernière question de la dernière étape ; « Suivante » partout ailleurs.
    const lastOverall =
      isLastOfStage && state !== null && state.plan.every((p) => p.id === q.kind || p.answered >= p.size)
    const nextLabel = lastOverall ? 'Terminer' : 'Suivante'
    const shown = Math.min(position, total)
    let card: ReactNode
    if (q.kind === 'conjugation') {
      card = <ConjCard key={`${position}-${cardKey(q.item.verb, q.item.form)}`} item={q.item} onAnswer={(r) => onAnswer(q, r)} onNext={next} nextLabel={nextLabel} />
    } else if (q.kind === 'adjective') {
      card = <AdjCard key={`${position}-${q.item.key}`} item={q.item} onAnswer={(r) => onAnswer(q, r)} onNext={next} nextLabel={nextLabel} />
    } else if (q.kind === 'point') {
      card = <FillCard key={`${position}-${q.question.key}`} question={q.question} furigana={furigana} onAnswer={(r) => onAnswer(q, r)} onNext={next} nextLabel={nextLabel} />
    } else if (q.kind === 'errors') {
      card = (
        <SelfCheckCard
          key={`${position}-${q.fault.key}`}
          item={q.fault}
          furigana={furigana}
          caption={STAGE_FR.errors}
          onAnswer={(r) => onAnswer(q, r)}
          onNext={next}
        />
      )
    } else {
      const situation = q.kind === 'teiru' ? SITUATION_FR[q.question.item.key.split('|')[2] as Situation] : null
      card = (
        <QuizCard
          key={`${position}-${q.question.item.key}`}
          question={q.question}
          furigana={furigana}
          prompt={
            situation ? (
              <>
                <strong>{situation[0]}</strong> · {situation[1]}
              </>
            ) : q.kind === 'particle' ? (
              'Quelle particule ?'
            ) : q.question.item.key.endsWith('|c') ? (
              'Transitif ou intransitif ?'
            ) : (
              'Quel verbe ?'
            )
          }
          showKind={false}
          caption={STAGE_FR[q.kind]}
          onAnswer={(r) => onAnswer(q, r)}
          nextLabel={nextLabel}
          onNext={next}
        />
      )
    }
    return (
      <section className="page seance seance-run-page">
        <div className="seance-top">
          <button type="button" className="seance-close" aria-label="Quitter la séance (tout est gardé)" onClick={() => setPhase('overview')}>
            ✕
          </button>
          <span className="fr seance-count">
            {shown} sur {total}
          </span>
          <span className="seance-top-fill" aria-hidden="true" />
        </div>
        <div className="seance-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={shown - 1}>
          <i style={{ width: `${total > 0 ? Math.round(((shown - 1) / total) * 100) : 0}%` }} />
        </div>
        {card}
      </section>
    )
  }

  const visible = state ? STAGES.filter((s) => stageStatus(state, s.id) !== 'absent') : []
  const minutes = Math.max(1, Math.round(total / 2))
  const sub = finished
    ? 'Ta séance du jour est faite'
    : started
      ? 'Ta séance du jour · reprends quand tu veux'
      : state && total > 0
        ? `Ta séance du jour · environ ${minutes} minute${minutes > 1 ? 's' : ''}`
        : 'Ta séance du jour'
  return (
    <section className="page seance">
      <header className="page-header seance-head">
        <h1>Exercices</h1>
        <p className="muted fr">{sub}</p>
        {finished && (
          <span className="seance-stamp">
            <Stamp kind="nibun" size={84} tilt={-6} />
          </span>
        )}
      </header>
      <SeanceDays today={today} log={log} />
      {state && total === 0 && (
        <p className="fr empty">Pas encore assez de matière pour une séance. Écris une entrée ou importe ton deck Anki.</p>
      )}
      {state && total > 0 && (
        <ol className="seance-steps">
          {visible.map((s, i) => {
            const status = stageStatus(state, s.id)
            const p = state.plan.find((x) => x.id === s.id)!
            return (
              <li key={s.id} className={`seance-step ${status}`}>
                <span className="seance-dot" aria-hidden="true">
                  {status === 'done' ? '✓' : i + 1}
                </span>
                <span className="seance-step-text">
                  <b className="fr">{s.fr}</b>
                  <small className="fr">
                    {p.size} question{p.size > 1 ? 's' : ''}
                    {status === 'done' ? ' · faite' : ''}
                  </small>
                </span>
              </li>
            )
          })}
        </ol>
      )}
      <div className="seance-grow" />
      <button type="button" className={finished ? 'sketch seance-go' : 'sketch primary seance-go'} disabled={busy} onClick={() => void begin()}>
        {finished ? 'Encore une séance' : started ? 'Continuer' : 'Commencer'}
      </button>
      {conj.current && verbs.length > 0 && (
        <ConjProgress
          state={conj.current}
          verbs={verbs}
          entries={entries}
          onChange={(next) => {
            conj.current = next
            redraw((n) => n + 1)
            void saveConj(next).catch(() => undefined)
          }}
        />
      )}
    </section>
  )
}
