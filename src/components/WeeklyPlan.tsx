import { useEffect, useMemo, useState } from 'react'
import { deckVerbs } from '../conj/verbs'
import { loadQuizHistory } from '../db'
import { Jp } from '../furigana'
import { weeklyPlan, type Exercise } from '../plan'
import type { QuizHistory } from '../quiz'
import type { AnkiLibrary, Entry, FuriganaFrom } from '../types'
import Block from './Block'
import Chevron from './Chevron'

interface Props {
  entries: Entry[]
  library: AnkiLibrary | null
  furigana: FuriganaFrom
  today: string
  onOpen: (exercise: Exercise) => void
}

const COUNT = ['Une piste tirée', 'Deux pistes tirées', 'Trois pistes tirées']

/** « À travailler cette semaine » (S12.2) : des pistes, jamais d'objectif ni de chiffre. */
export default function WeeklyPlan({ entries, library, furigana, today, onOpen }: Props) {
  const [history, setHistory] = useState<QuizHistory | null>(null)
  const hasVerbs = useMemo(() => deckVerbs(library).length > 0, [library])

  useEffect(() => {
    void loadQuizHistory()
      .catch(() => ({}))
      .then(setHistory)
  }, [])

  if (!history) return null
  const plan = weeklyPlan(entries, history, today, hasVerbs)

  return (
    <Block role="write" ja="次" title="À travailler cette semaine" className="stat-block plan-block">
      {plan.length === 0 ? (
        <p className="fr">Rien de particulier à travailler, continue d'écrire.</p>
      ) : (
        <>
          <p className="fr">{COUNT[plan.length - 1]} de tes 7 derniers jours, à ton rythme.</p>
          <ol className="plan-list">
            {plan.map((p) => (
              <li key={p.exercise}>
                <button type="button" className="plan-card" onClick={() => onOpen(p.exercise)}>
                  <span className="plan-text">
                    <strong className="fr">{p.title}</strong>
                    <span className="plan-example" lang="ja">
                      {p.original} → <Jp text={p.corrected} furigana={furigana} />
                    </span>
                    <small className="fr">Exercice : {p.name}</small>
                  </span>
                  <Chevron dir="right" size={22} />
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </Block>
  )
}
