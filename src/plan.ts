/*
  Plan d'action de la semaine (S12.2) : jusqu'à trois pistes tirées des corrections des 7 derniers jours,
  chacune liée à un exercice. Tout est calculé sur le téléphone, sans appel à l'API.
*/
import { collectItems, recentFromDay, type QuizHistory, type QuizItem } from './quiz'
import { transitivityLinkOf } from './transitivity'
import type { Entry } from './types'

export type Exercise = 'errors' | 'particle' | 'conjugation' | 'transitivity'

export const MAX_PRIORITIES = 3
/** « Revoir mes erreurs » s'ouvre à partir de ce nombre de fautes corrigées. */
export const MIN_ERRORS = 3

const LABELS: Record<Exercise, { title: string; name: string }> = {
  errors: { title: 'Tes tournures de phrase', name: 'Revoir mes erreurs' },
  particle: { title: 'Les particules', name: 'Particules' },
  conjugation: { title: 'Les conjugaisons', name: 'Conjugaison' },
  transitivity: { title: 'Transitif ou intransitif', name: 'Transitif ou intransitif' },
}

export interface Priority {
  exercise: Exercise
  title: string
  /** Nom de l'exercice, tel qu'il apparaît dans l'onglet Exercices. */
  name: string
  /** La faute la plus récente de cette piste : telle qu'écrite, puis corrigée (avec furigana). */
  original: string
  corrected: string
}

function exerciseFor(item: QuizItem, hasVerbs: boolean): Exercise {
  if (transitivityLinkOf(item, '')?.kind === 'swap') return 'transitivity'
  if (item.kind === 'particule') return 'particle'
  // Sans verbe de deck, l'exercice de conjugaison ne propose rien.
  if (item.kind === 'conjugaison' && hasVerbs) return 'conjugation'
  return 'errors'
}

export function weeklyPlan(entries: Entry[], history: QuizHistory, today: string, hasVerbs: boolean): Priority[] {
  const from = recentFromDay(today)
  const week = entries.filter((e) => e.id >= from && e.id <= today).sort((a, b) => b.id.localeCompare(a.id))
  const errorsOpen = collectItems(entries).length >= MIN_ERRORS
  const groups = new Map<Exercise, QuizItem[]>()
  for (const item of collectItems(week)) {
    if (history[item.key]?.hidden) continue
    const exercise = exerciseFor(item, hasVerbs)
    if (exercise === 'errors' && !errorsOpen) continue
    groups.set(exercise, [...(groups.get(exercise) ?? []), item])
  }
  return [...groups]
    .sort(([, a], [, b]) => b.length - a.length || (b[0].lastSeen ?? '').localeCompare(a[0].lastSeen ?? ''))
    .slice(0, MAX_PRIORITIES)
    .map(([exercise, [latest]]) => ({
      exercise,
      ...LABELS[exercise],
      original: latest.original,
      corrected: latest.corrected,
    }))
}
