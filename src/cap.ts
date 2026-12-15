/*
  « Mon cap » (S7.5) : un objectif facultatif pour la semaine, toujours sur des actions (écrire un jour, faire une séance,
  corriger une entrée), jamais sur un nombre de caractères. Il se choisit et se retire quand on veut.
  On ne garde que son type et son nombre : l'avancée se lit chaque fois dans ce qui a été fait cette semaine (lundi à dimanche).
  Une semaine qui repart à zéro ne laisse donc aucune trace de la précédente.
*/

import type { StickerId, SeanceLog } from './seanceReward'
import type { Entry } from './types'

export const CAP_KINDS = ['write', 'seances', 'correct'] as const
export type CapKind = (typeof CAP_KINDS)[number]

export interface Cap {
  kind: CapKind
  /** Combien de jours, de séances ou d'entrées pour la semaine (1 à 7). */
  target: number
}

/** Le plus grand nombre proposé : une semaine a sept jours. */
export const CAP_MAX = 7

/** Les nombres proposés au départ. */
export const DEFAULT_TARGET: Record<CapKind, number> = { write: 3, seances: 2, correct: 2 }

/** Relit un cap rangé ou importé : seuls le type et le nombre sont gardés. */
export function normalizeCap(raw: unknown): Cap | null {
  if (!raw || typeof raw !== 'object') return null
  const { kind, target } = raw as { kind?: unknown; target?: unknown }
  if (typeof kind !== 'string' || !(CAP_KINDS as readonly string[]).includes(kind)) return null
  if (typeof target !== 'number' || !Number.isFinite(target)) return null
  return { kind: kind as CapKind, target: Math.min(CAP_MAX, Math.max(1, Math.floor(target))) }
}

/** Une sauvegarde importée ne remplace pas le cap déjà choisi sur ce téléphone. */
export function mergeCap(mine: Cap | null, theirs: Cap | null): Cap | null {
  return mine ?? theirs ?? null
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Les sept jours (AAAA-MM-JJ) de la semaine de `day`, du lundi au dimanche. */
export function weekOf(day: string): string[] {
  const [y, m, d] = day.split('-').map(Number)
  const start = Date.UTC(y, m - 1, d)
  const sinceMonday = (new Date(start).getUTCDay() + 6) % 7
  return Array.from({ length: 7 }, (_, i) => new Date(start + (i - sinceMonday) * 86_400_000).toISOString().slice(0, 10))
}

/** Le jour (heure locale) d'un instant. */
function localDay(ms: number): string {
  const date = new Date(ms)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Ce que l'appli sait déjà : les entrées, les jours de séance et les autocollants gagnés avec les entrées. */
export interface CapData {
  entries: Entry[]
  seances: SeanceLog
  rewards: SeanceLog
}

/** Un emplacement plein : le jour, et son autocollant s'il y en a un. */
export interface CapSlot {
  day: string
  sticker?: StickerId
}

export interface CapProgress {
  /** Ce qui est fait cette semaine (peut dépasser le nombre voulu). */
  count: number
  target: number
  reached: boolean
  /** Un emplacement par unité voulue : plein (jour, autocollant) ou vide (null). */
  slots: (CapSlot | null)[]
  /** Lundi, et rien encore : la semaine commence. */
  newWeek: boolean
}

export function capProgress(cap: Cap, data: CapData, today: string): CapProgress {
  const week = weekOf(today)
  const inWeek = new Set(week)
  let done: CapSlot[]
  if (cap.kind === 'write') {
    done = week
      .filter((day) => data.entries.some((e) => e.id === day && e.text.trim() !== ''))
      .map((day) => ({ day, sticker: data.rewards[day] }))
  } else if (cap.kind === 'seances') {
    done = week.filter((day) => data.seances[day]).map((day) => ({ day, sticker: data.seances[day] }))
  } else {
    done = data.entries
      .filter((e) => e.correction && inWeek.has(localDay(e.correction.createdAt)))
      .map((e) => e.id)
      .sort()
      .map((day) => ({ day, sticker: data.rewards[day] }))
  }
  const slots = Array.from({ length: cap.target }, (_, i) => {
    const slot = done[i]
    if (!slot) return null
    return slot.sticker ? slot : { day: slot.day }
  })
  return { count: done.length, target: cap.target, reached: done.length >= cap.target, slots, newWeek: done.length === 0 && week[0] === today }
}

const many = (n: number, one: string, more: string) => `${n} ${n > 1 ? more : one}`

/** « écrire 4 jours », « faire 1 séance d'exercices », « corriger 3 entrées ». */
export function capSentence(cap: Cap): string {
  if (cap.kind === 'write') return `écrire ${many(cap.target, 'jour', 'jours')}`
  if (cap.kind === 'seances') return `faire ${many(cap.target, 'séance', 'séances')} d’exercices`
  return `corriger ${many(cap.target, 'entrée', 'entrées')}`
}

/** « tu as écrit 4 jours cette semaine » : pour le cap atteint. */
export function capDoneText(cap: Cap): string {
  if (cap.kind === 'write') return `tu as écrit ${many(cap.target, 'jour', 'jours')} cette semaine`
  if (cap.kind === 'seances') return `tu as fait ${many(cap.target, 'séance', 'séances')} d’exercices cette semaine`
  return `tu as corrigé ${many(cap.target, 'entrée', 'entrées')} cette semaine`
}

/** La ligne du haut quand le cap est en cours. */
export function capHeadline(cap: Cap, progress: CapProgress): string {
  return `${progress.newWeek ? 'Nouvelle semaine' : 'Cette semaine'} : ${capSentence(cap)}`
}
