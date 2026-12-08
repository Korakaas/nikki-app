/*
  Les questions de chaque étape de la séance (S18.23, S18.24). Tout est local, aucun appel à l'API.
  On réutilise les constructeurs des exercices existants ; ici on ne fait que les brancher sur le parcours.
*/

import { adjectiveFaults } from './conj/adjFaults'
import { buildAdjectiveDrill, type AdjItem } from './conj/adjectives'
import { journalFaults } from './conj/faults'
import { buildSession, GROUP_FORM, type ConjState, type SessionItem } from './conj/srs'
import type { Verb } from './conj/engine'
import { dailyFill, fillPool, isDue, type FillQuestion } from './grammarFill'
import { buildParticleDrill } from './particles'
import { buildQuiz, collectItems, recentFromDay, type QuizHistory, type QuizItem, type QuizQuestion } from './quiz'
import { MAX_SIZE, stageSize, type StageId } from './seance'
import { buildTeiruSlots } from './teiru'
import { buildTransitivityDrill, type TransitivityLink } from './transitivity'
import type { AnkiLibrary, Difficulty, Entry, WeeklyReview } from './types'
import { buildYarimorai, ymMissed, type YmItem } from './yarimorai'

export type SeanceQuestion =
  | { kind: 'conjugation'; item: SessionItem }
  | { kind: 'adjective'; item: AdjItem }
  | { kind: 'particle' | 'transitivity' | 'teiru'; question: QuizQuestion }
  | { kind: 'yarimorai'; item: YmItem }
  | { kind: 'errors'; fault: QuizItem }
  | { kind: 'point'; question: FillQuestion }

export interface SeanceContext {
  entries: Entry[]
  library: AnkiLibrary | null
  /** Verbes de la conjugaison (deck + verbes de base), vide sans deck. */
  verbs: Verb[]
  /** Verbes du deck, pour les proposer un peu plus souvent. */
  deck: Set<string>
  links: TransitivityLink[]
  history: QuizHistory
  conj: ConjState | null
  difficulty: Difficulty
  focus: WeeklyReview['focus'] | null
  today: string
  now: number
  rand?: () => number
  /** Change la pioche du point du jour quand on refait une séance le même jour. */
  nonce?: string
}

/** Un « Revoir mes erreurs » demande au moins 3 erreurs corrigées, comme le mini-quiz. */
const MIN_ERRORS = 3

const missed = (history: QuizHistory, key: string) => (history[key]?.wrong ?? 0) > (history[key]?.right ?? 0)

/** Les questions d'une étape, `count` au plus (moins quand la réserve est petite). */
export function buildStage(id: StageId, count: number, ctx: SeanceContext): SeanceQuestion[] {
  const rand = ctx.rand ?? Math.random
  switch (id) {
    case 'conjugation': {
      if (!ctx.conj || ctx.verbs.length === 0) return []
      return buildSession(ctx.conj, ctx.verbs, ctx.today, 'form', count, rand, journalFaults(ctx.entries, ctx.verbs))
        .filter((item) => item.form !== GROUP_FORM)
        .map((item) => ({ kind: 'conjugation' as const, item }))
    }
    case 'adjective':
      return buildAdjectiveDrill(ctx.history, count, rand, ctx.now, adjectiveFaults(ctx.entries)).map((item) => ({
        kind: 'adjective' as const,
        item,
      }))
    case 'particle':
      return buildParticleDrill(ctx.entries, ctx.history, count, rand, ctx.now).map((question) => ({
        kind: 'particle' as const,
        question,
      }))
    case 'transitivity':
      return buildTransitivityDrill(ctx.history, ctx.deck, ctx.links, count, rand, ctx.now).map((question) => ({
        kind: 'transitivity' as const,
        question,
      }))
    case 'teiru':
      return buildTeiruSlots(ctx.history, ctx.deck, ctx.links, count, rand, ctx.now).map((question) => ({
        kind: 'teiru' as const,
        question,
      }))
    case 'yarimorai':
      return buildYarimorai(ctx.history, count, rand, ctx.now).map((item) => ({ kind: 'yarimorai' as const, item }))
    case 'errors': {
      const items = collectItems(ctx.entries)
      if (items.length < MIN_ERRORS) return []
      return buildQuiz(items, ctx.history, count, rand, ctx.now, recentFromDay(ctx.today)).map((fault) => ({
        kind: 'errors' as const,
        fault,
      }))
    }
    case 'point': {
      const pool = fillPool(ctx.difficulty, ctx.library, ctx.focus)
      return dailyFill(ctx.today, pool, ctx.history, ctx.now, count, ctx.nonce ?? '').map((question) => ({
        kind: 'point' as const,
        question,
      }))
    }
  }
}

/** Ce qu'une étape a à revoir : fautes de ton journal, cartes dues, questions ratées, points ratés. */
function toReview(id: StageId, list: SeanceQuestion[], ctx: SeanceContext): number {
  switch (id) {
    case 'conjugation':
      return list.filter((q) => q.kind === 'conjugation' && (q.item.fault || !q.item.fresh)).length
    case 'adjective':
      return list.filter((q) => q.kind === 'adjective' && (q.item.fault || missed(ctx.history, q.item.key))).length
    case 'particle':
    case 'transitivity':
    case 'teiru':
      return list.filter((q) => 'question' in q && 'item' in q.question && missed(ctx.history, q.question.item.key)).length
    case 'yarimorai':
      return list.filter((q) => q.kind === 'yarimorai' && ymMissed(q.item, ctx.history)).length
    case 'errors':
      return list.filter((q) => q.kind === 'errors' && missed(ctx.history, q.fault.key)).length
    case 'point':
      return list.filter((q) => q.kind === 'point' && isDue(q.question, ctx.history, ctx.now)).length
  }
}

/** Le nombre de questions de chaque étape au départ d'une séance : 3, jusqu'à 5 avec des choses à revoir. */
export function planSizes(ctx: SeanceContext): Partial<Record<StageId, number>> {
  const out: Partial<Record<StageId, number>> = {}
  const ids: StageId[] = ['conjugation', 'adjective', 'particle', 'transitivity', 'teiru', 'yarimorai', 'errors', 'point']
  for (const id of ids) {
    const list = buildStage(id, MAX_SIZE, ctx)
    out[id] = stageSize(list.length, toReview(id, list, ctx))
  }
  return out
}
