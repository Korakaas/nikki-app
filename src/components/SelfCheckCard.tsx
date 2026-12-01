import { useState } from 'react'
import { Jp } from '../furigana'
import { sameAnswer, type QuizItem } from '../quiz'
import type { FuriganaFrom } from '../types'
import { KIND_FR } from './QuizCard'

interface Props {
  item: QuizItem
  furigana: FuriganaFrom
  /** Appelé une fois : vrai pour « Je l'avais ». */
  onAnswer: (right: boolean) => void
  /** Dans une série : passe à la suite dès que tu t'es notée. */
  onNext?: () => void
  /** Ligne au-dessus de la question (ex. « Question 2 sur 5 »). */
  caption?: string
  /** Écarte cette question pour de bon ; sans lui, pas de lien. */
  onHide?: () => void
}

/** Une de tes fautes à corriger de tête : on montre la correction, puis tu dis si tu l'avais (S6.5). */
export default function SelfCheckCard({ item, furigana, onAnswer, onNext, caption, onHide }: Props) {
  const [shown, setShown] = useState(false)
  const [had, setHad] = useState<boolean | null>(null)
  // Ta réponse tapée (S6.6) : facultative, jamais enregistrée.
  const [typed, setTyped] = useState('')
  const answer = typed.trim()
  const { before = '', after = '', previous } = item.passage ?? {}
  const fixed = item.fixed ?? { before, after }

  function judge(right: boolean) {
    if (had !== null) return
    setHad(right)
    onAnswer(right)
    onNext?.()
  }

  return (
    <div className="quiz">
      <p className="fr quiz-count">
        {caption ? `${caption} · ` : ''}
        {KIND_FR[item.kind] ?? item.kind}
      </p>
      <p className="quiz-prompt fr">Comment tu le corrigerais ?</p>
      {previous && (
        <p className="quiz-previous" lang="ja">
          {previous}
        </p>
      )}
      <p className="quiz-sentence" lang="ja">
        {before}
        <u className="quiz-fault">{item.original}</u>
        {after}
      </p>
      {!shown ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            // Le clavier se ferme pour laisser voir la correction.
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
            setShown(true)
          }}
        >
          <input
            className="conj-input quiz-typed"
            lang="ja"
            inputMode="text"
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            placeholder="ta correction (facultatif)"
            aria-label="Ta correction du passage souligné (facultatif)"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
          <div className="actions">
            <button type="submit" className="sketch primary">
              Voir la correction
            </button>
          </div>
        </form>
      ) : (
        <div className="quiz-result" lang="ja">
          {answer && (
            <p className="quiz-yours">
              <span className="fr" lang="fr">
                Ta réponse :
              </span>{' '}
              {answer}
            </p>
          )}
          <p className="quiz-sentence quiz-corrected">
            <Jp text={fixed.before} furigana={furigana} />
            <mark className="quiz-fix">
              <Jp text={item.corrected} furigana={furigana} />
            </mark>
            <Jp text={fixed.after} furigana={furigana} />
          </p>
          {sameAnswer(answer, item.corrected) && (
            <p className="green-ink">
              <span lang="fr">Exactement ça !</span>
            </p>
          )}
          {item.explanation && (
            <p className="fix-why">
              <Jp text={item.explanation} furigana={furigana} />
            </p>
          )}
          {had === null ? (
            <div className="actions quiz-actions" lang="fr">
              <button type="button" className="sketch" onClick={() => judge(true)}>
                Je l'avais
              </button>
              <button type="button" className="sketch" onClick={() => judge(false)}>
                Pas encore
              </button>
            </div>
          ) : (
            <p className="fr" lang="fr">
              C'est noté ✓
            </p>
          )}
        </div>
      )}
      {onHide && (
        <p className="fr quiz-hide">
          <button type="button" className="link" onClick={onHide}>
            Retirer cette question (ce n'était pas une vraie erreur)
          </button>
        </p>
      )}
    </div>
  )
}
