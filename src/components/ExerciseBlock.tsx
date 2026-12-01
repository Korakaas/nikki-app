import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { readFlag, writeFlag } from '../flags'
import type { Exercise } from '../plan'
import Block from './Block'

export type ExerciseId = Exercise | 'point'

/** Exercice demandé depuis un autre écran : son bloc s'ouvre pour cette visite, sans changer le choix gardé. */
export const ExerciseFocus = createContext<ExerciseId | null>(null)

interface Props {
  id: ExerciseId
  ja: string
  title: string
  /** La ligne montrée sous le titre quand le bloc est replié. */
  summary: ReactNode
  children: ReactNode
}

/**
 * Un bloc de l'onglet Exercices (S18.22) : replié la première fois, puis comme tu l'as laissé.
 * Le contenu reste monté quand il est replié : une série en cours n'est pas perdue.
 */
export default function ExerciseBlock({ id, ja, title, summary, children }: Props) {
  const key = `nikki-ex-${id}`
  const focused = useContext(ExerciseFocus) === id
  const [open, setOpen] = useState(() => focused || readFlag(key, false))

  useEffect(() => {
    if (focused) setOpen(true)
  }, [focused])

  function toggle() {
    writeFlag(key, !open)
    setOpen(!open)
  }

  return (
    <Block role="train" ja={ja} title={title} summary={summary} open={open} onToggle={toggle} keepMounted>
      {children}
    </Block>
  )
}
