import { useEffect, useRef, useState } from 'react'
import { Jp } from '../furigana'
import type { FuriganaFrom } from '../types'
import {
  checkEnding, checkScene, sceneSentences, type FormItem, type SceneItem, type SelfItem, type YmItem,
} from '../yarimorai'
import Retype from './Retype'

interface Props<T extends YmItem = YmItem> {
  item: T
  furigana: FuriganaFrom
  onAnswer: (right: boolean) => void
  onNext: () => void
  nextLabel: string
}

const INPUT = {
  lang: 'ja',
  autoCapitalize: 'off',
  autoCorrect: 'off',
  autoComplete: 'off',
  spellCheck: false,
} as const

const blur = () => {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

/** Qui fait l'action, et pour qui. */
function WhoDoes({ item, furigana }: { item: YmItem; furigana: FuriganaFrom }) {
  return (
    <div className="ym-who">
      <span className="ym-person">
        <b>
          <Jp text={item.doer} furigana={furigana} />
        </b>
        <small className="fr">fait l’action</small>
      </span>
      <span className="ym-arrow" aria-label="pour">
        →
      </span>
      <span className="ym-person">
        <b>
          <Jp text={item.receiver} furigana={furigana} />
        </b>
        <small className="fr">en profite</small>
      </span>
    </div>
  )
}

function Next({ label, onNext }: { label: string; onNext: () => void }) {
  return (
    <div className="actions">
      <button type="button" className="sketch primary" autoFocus onClick={onNext}>
        {label}
      </button>
    </div>
  )
}

/** La même scène des deux côtés : particule et fin du verbe, avec くれる puis もらう. */
function SceneCard({ item, furigana, onAnswer, onNext, nextLabel }: Props<SceneItem>) {
  const [typed, setTyped] = useState<[string, string, string, string]>(['', '', '', ''])
  const [result, setResult] = useState<{ kureru: boolean; morau: boolean } | null>(null)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    refs.current[0]?.focus()
  }, [])

  function submit(values: [string, string, string, string]) {
    if (result !== null) return
    const verdict = checkScene(item, values)
    setResult(verdict)
    onAnswer(verdict.kureru && verdict.morau)
    blur()
  }

  /** « Entrée » passe à la case vide suivante ; quand tout est rempli, on vérifie. */
  function enter(i: number) {
    const empty = [1, 2, 3].map((n) => (i + n) % 4).find((n) => typed[n].trim() === '')
    if (empty !== undefined) refs.current[empty]?.focus()
    else if (typed.every((v) => v.trim() !== '')) submit(typed)
  }

  const slot = (i: number, kind: 'particle' | 'ending', label: string) => (
    <input
      {...INPUT}
      ref={(el) => {
        refs.current[i] = el
      }}
      className={`ym-slot ${kind}`}
      aria-label={label}
      enterKeyHint={i === 3 ? 'done' : 'next'}
      value={typed[i]}
      readOnly={result !== null}
      onChange={(e) => {
        const next = [...typed] as [string, string, string, string]
        next[i] = e.target.value
        setTyped(next)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
          e.preventDefault()
          enter(i)
        }
      }}
    />
  )
  const sentences = sceneSentences(item)
  const wrong = result !== null && !(result.kureru && result.morau)

  return (
    <div className="seance-card">
      <p className="fr quiz-count">La même scène, des deux côtés</p>
      <p className="ym-fr fr">{item.fr}</p>
      <div className="ym-lines" lang="ja">
        <p className="ym-line">
          <span className="ym-num" aria-hidden="true">①</span>
          <span><Jp text={item.who} furigana={furigana} />が<Jp text="{私|わたし}" furigana={furigana} /></span>
          {slot(0, 'particle', 'Particule, phrase 1')}
          <span><Jp text={item.middle} furigana={furigana} /></span>
          <span className="ym-end">
            {slot(1, 'ending', 'Fin du verbe, phrase 1')}。
          </span>
        </p>
        <p className="ym-line">
          <span className="ym-num" aria-hidden="true">②</span>
          <span><Jp text="{私|わたし}" furigana={furigana} />は<Jp text={item.who} furigana={furigana} /></span>
          {slot(2, 'particle', 'Particule, phrase 2')}
          <span><Jp text={item.middle} furigana={furigana} /></span>
          <span className="ym-end">
            {slot(3, 'ending', 'Fin du verbe, phrase 2')}。
          </span>
        </p>
      </div>
      {result === null && (
        <div className="actions quiz-actions">
          <button type="button" className="sketch" onClick={() => submit(['', '', '', ''])}>
            Je ne sais pas
          </button>
          <button type="button" className="sketch primary" disabled={typed.some((v) => v.trim() === '')} onClick={() => submit(typed)}>
            Vérifier
          </button>
        </div>
      )}
      {result !== null && (
        <div className="quiz-result">
          <p className="fr">{wrong ? 'Pas tout à fait.' : 'Bien joué !'}</p>
          {[result.kureru, result.morau].map((ok, i) => (
            <p key={i} className={ok ? 'green-ink' : 'red-ink'} lang="ja">
              {i === 0 ? '① ' : '② '}
              <Jp text={sentences[i]} furigana={furigana} />
              {ok ? ' ✓' : ''}
            </p>
          ))}
          {wrong && <WhoDoes item={item} furigana={furigana} />}
          <p className="fix-why fr">{item.why}</p>
          <Next label={nextLabel} onNext={onNext} />
        </div>
      )}
    </div>
  )
}

/** あげた, くれた ou もらった ? */
function FormCard({ item, furigana, onAnswer, onNext, nextLabel }: Props<FormItem>) {
  const [typed, setTyped] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const [retyped, setRetyped] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function submit(raw: string) {
    if (result !== null) return
    const right = checkEnding(item.answer, raw, item.stem)
    setResult(right)
    onAnswer(right)
    blur()
  }

  return (
    <div className="seance-card">
      <p className="fr quiz-count">あげた, くれた ou もらった ?</p>
      <p className="ym-fr fr">{item.fr}</p>
      <p className="fill-frame" lang="ja">
        <Jp text={item.stem} furigana={furigana} />
        ＿＿＿。
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (typed.trim() !== '') submit(typed)
        }}
      >
        <input
          {...INPUT}
          ref={inputRef}
          className="conj-input"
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
            <span lang="ja">
              <Jp text={`${item.stem}${item.answer}。`} furigana={furigana} />
            </span>
          </p>
          {!result && <WhoDoes item={item} furigana={furigana} />}
          <p className="fix-why fr">{item.why}</p>
          {result === false && !retyped ? (
            <Retype check={(raw) => checkEnding(item.answer, raw, item.stem)} onDone={() => setRetyped(true)} />
          ) : (
            <Next label={nextLabel} onNext={onNext} />
          )}
        </div>
      )}
    </div>
  )
}

/** Demander poliment ou corriger une phrase : on montre la réponse, puis tu dis si tu l'avais. */
function SelfCard({ item, furigana, onAnswer, onNext }: Props<SelfItem>) {
  const [typed, setTyped] = useState('')
  const [shown, setShown] = useState(false)
  const done = useRef(false)

  function judge(right: boolean) {
    if (done.current) return
    done.current = true
    onAnswer(right)
    onNext()
  }

  return (
    <div className="seance-card">
      <p className="fr quiz-count">{item.wrong ? 'Corrige la phrase' : 'Comment tu le dirais ?'}</p>
      <p className="ym-fr fr">{item.fr}</p>
      {item.wrong && (
        <p className="fill-frame" lang="ja">
          <Jp text={item.wrong} furigana={furigana} />
        </p>
      )}
      {item.words && (
        <p className="fill-fr" lang="ja">
          <Jp text={item.words} furigana={furigana} />
        </p>
      )}
      {!shown ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            blur()
            setShown(true)
          }}
        >
          <input
            {...INPUT}
            className="conj-input quiz-typed"
            enterKeyHint="done"
            placeholder="ta phrase (facultatif)"
            aria-label="Ta phrase (facultatif)"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
          <div className="actions">
            <button type="submit" className="sketch primary">
              Voir la réponse
            </button>
          </div>
        </form>
      ) : (
        <div className="quiz-result">
          {typed.trim() && (
            <p className="quiz-yours">
              <span className="fr">Ta réponse :</span> <span lang="ja">{typed.trim()}</span>
            </p>
          )}
          {item.answers.map((a, i) => (
            <p key={a} className="quiz-sentence" lang="ja">
              {i > 0 && <span className="fr muted" lang="fr">ou </span>}
              <Jp text={a} furigana={furigana} />
            </p>
          ))}
          <WhoDoes item={item} furigana={furigana} />
          <p className="fix-why fr">{item.why}</p>
          <div className="actions quiz-actions">
            <button type="button" className="sketch" onClick={() => judge(false)}>
              Pas encore
            </button>
            <button type="button" className="sketch" onClick={() => judge(true)}>
              Je l'avais
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function YarimoraiCard({ item, ...rest }: Props) {
  if (item.serie === 'scene') return <SceneCard item={item} {...rest} />
  if (item.serie === 'form') return <FormCard item={item} {...rest} />
  return <SelfCard item={item} {...rest} />
}
