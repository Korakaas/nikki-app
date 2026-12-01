import { useRef, useState } from 'react'
import { loadQuizHistory, saveQuizHistory, todayId } from '../db'
import { Jp } from '../furigana'
import { buildQuiz, collectItems, hideItem, recentFromDay, recordAnswer, type QuizHistory, type QuizItem } from '../quiz'
import { MIN_ERRORS } from '../plan'
import SelfCheckCard from './SelfCheckCard'
import type { Entry, FuriganaFrom } from '../types'
import ExerciseBlock from './ExerciseBlock'

interface Props {
  entries: Entry[]
  furigana: FuriganaFrom
}


/** Mini-quiz : on te montre ta phrase fautive, tu la corriges de tête. */
export default function ErrorQuiz({ entries, furigana }: Props) {
  const items = collectItems(entries)
  const [questions, setQuestions] = useState<QuizItem[] | null>(null)
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<QuizItem[]>([])
  const history = useRef<QuizHistory>({})

  async function start() {
    history.current = await loadQuizHistory().catch(() => ({}))
    setQuestions(buildQuiz(items, history.current, 5, Math.random, Date.now(), recentFromDay(todayId())))
    setIndex(0)
    setScore(0)
    setMissed([])
  }

  async function answer(q: QuizItem, right: boolean) {
    if (right) setScore((s) => s + 1)
    else setMissed((m) => [...m, q])
    history.current = recordAnswer(history.current, q.key, right)
    await saveQuizHistory(history.current).catch(() => undefined)
  }

  async function hide(q: QuizItem) {
    history.current = hideItem(history.current, q.key)
    // La question suivante prend sa place : on ne change pas l'index.
    setQuestions((qs) => qs?.filter((x) => x.key !== q.key) ?? null)
    await saveQuizHistory(history.current).catch(() => undefined)
  }

  if (items.length < MIN_ERRORS) {
    return (
      <ExerciseBlock id="errors" ja="復習" title="Revoir mes erreurs" summary={`Se débloque avec ${MIN_ERRORS} erreurs corrigées (${items.length} pour l'instant).`}>
        <p className="fr empty">
          Se débloque avec {MIN_ERRORS} erreurs corrigées ({items.length} pour l'instant).
        </p>
      </ExerciseBlock>
    )
  }

  if (!questions) {
    return (
      <ExerciseBlock id="errors" ja="復習" title="Revoir mes erreurs" summary="Tes erreurs corrigées">
        <p className="fr empty">
          5 questions tirées de tes propres fautes.
        </p>
        <div className="actions">
          <button type="button" className="sketch primary" onClick={() => void start()}>
            Lancer
          </button>
        </div>
      </ExerciseBlock>
    )
  }

  const done = index >= questions.length
  if (done && questions.length === 0) {
    return (
      <ExerciseBlock id="errors" ja="復習" title="Revoir mes erreurs" summary="Série ouverte">
        <p className="fr empty">Plus de question disponible pour l'instant.</p>
        <div className="actions">
          <button type="button" className="sketch" onClick={() => setQuestions(null)}>
            Fermer
          </button>
        </div>
      </ExerciseBlock>
    )
  }
  if (done) {
    return (
      <ExerciseBlock id="errors" ja="復習" title="Revoir mes erreurs" summary="Série ouverte">
        <div className="quiz">
          <p className="quiz-score green-ink">
            {score} / {questions.length}
          </p>
          {missed.length > 0 && (
            <>
              <h3 className="sub fr">À retenir</h3>
              <ul className="review-list">
                {missed.map((q) => (
                  <li key={q.key}>
                    <p className="fix-line" lang="ja">
                      <del className="fix-original">{q.original}</del>
                      <span className="fix-arrow" aria-hidden="true">
                        →
                      </span>
                      <span className="red-ink">
                        <Jp text={q.corrected} furigana={furigana} />
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="actions quiz-actions">
            <button type="button" className="sketch primary" onClick={() => void start()}>
              Encore 5 questions
            </button>
            <button type="button" className="sketch" onClick={() => setQuestions(null)}>
              Fermer
            </button>
          </div>
        </div>
      </ExerciseBlock>
    )
  }

  const q = questions[index]
  return (
    <ExerciseBlock id="errors" ja="復習" title="Revoir mes erreurs" summary="Série ouverte">
      <SelfCheckCard
        key={`${index}-${q.key}`}
        item={q}
        furigana={furigana}
        caption={`Question ${index + 1} sur ${questions.length}`}
        onAnswer={(right) => void answer(q, right)}
        onHide={() => void hide(q)}
        onNext={() => setIndex(index + 1)}
      />
    </ExerciseBlock>
  )
}
