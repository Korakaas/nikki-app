import { parseMarkup, plainText } from './furigana'
import { addDays } from './format'
import type { Entry, ErrorKind } from './types'

export interface QuizItem {
  key: string
  entryId: string
  kind: ErrorKind
  /** Passage fautif tel que tu l'avais écrit. */
  original: string
  /** Passage corrigé, avec balisage de furigana. */
  corrected: string
  correctPlain: string
  explanation: string
  /** Phrase à trou des exercices de particules et de transitivité. */
  context?: string
  /** Faute de ton journal : la phrase d'origine autour du passage. Absent si on ne la retrouve pas. */
  passage?: Passage
  /** Jour de l'entrée la plus récente où cette faute apparaît (AAAA-MM-JJ). */
  lastSeen?: string
  /** Ce qui entoure le passage une fois les autres fautes de la phrase corrigées (avec furigana). */
  fixed?: { before: string; after: string }
  /** Les autres fautes situées autour du passage, placées dans `before` ou `after`. */
  around?: Around[]
}

export interface Around {
  key: string
  side: 'before' | 'after'
  /** Position dans le texte de ce côté. */
  at: number
  length: number
  corrected: string
}

export interface Passage {
  before: string
  after: string
  /** Phrase précédente de l'entrée, seulement quand le passage fautif couvre toute la phrase. */
  previous?: string
}

export interface QuizQuestion {
  item: QuizItem
  options: string[]
}

export type QuizHistory = Record<
  string,
  { right: number; wrong: number; last: number; /** Écartée par l'utilisatrice : ne revient plus. */ hidden?: boolean }
>

const SENTENCE_END = /[。！？!?\n]/

/** La phrase (ou les phrases) qui contient le passage, découpée autour de lui. */
function passageIn(source: string, fault: string): Passage | undefined {
  const at = source.indexOf(fault)
  if (at < 0) return undefined
  const end = at + fault.length
  let start = at
  while (start > 0 && !SENTENCE_END.test(source[start - 1])) start--
  let stop = end
  // Un passage qui finit déjà par un point ferme la phrase.
  if (!SENTENCE_END.test(source[end - 1])) {
    while (stop < source.length && !SENTENCE_END.test(source[stop])) stop++
    if (stop < source.length) stop++
  }
  const before = source.slice(start, at).trimStart()
  const after = source.slice(end, stop).trimEnd()
  // « Toute la phrase » : il ne reste autour que de la ponctuation.
  if (/[\p{L}\p{N}]/u.test(before + after)) return { before, after }
  const previous = source
    .slice(0, start)
    .split(/(?<=[。！？!?\n])/)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s))
    .pop()
  return { before, after, ...(previous ? { previous } : {}) }
}

/** Où se trouvent les autres fautes de la même entrée dans le texte autour du passage. */
function faultsAround(passage: Passage, others: { key: string; original: string; corrected: string }[]): Around[] {
  return others.flatMap((o) => {
    for (const side of ['before', 'after'] as const) {
      const at = passage[side].indexOf(o.original)
      if (at >= 0) return [{ key: o.key, side, at, length: o.original.length, corrected: o.corrected }]
    }
    // Hors de la phrase, ou à cheval sur le passage demandé : laissée telle quelle.
    return []
  })
}

/** Le texte d'un côté, avec ses fautes corrigées ; deux fautes qui se chevauchent : la première seulement. */
function fixSide(text: string, found: Around[]): string {
  let out = ''
  let done = 0
  for (const f of [...found].sort((a, b) => a.at - b.at)) {
    if (f.at < done) continue
    out += text.slice(done, f.at) + f.corrected
    done = f.at + f.length
  }
  return out + text.slice(done)
}

/** Ajoute la phrase corrigée autour du passage, sans les fautes que tu as retirées. */
function withFixes(item: QuizItem, history: QuizHistory): QuizItem {
  const { passage } = item
  if (!passage) return item
  const kept = (item.around ?? []).filter((f) => !history[f.key]?.hidden)
  const side = (name: 'before' | 'after') => fixSide(passage[name], kept.filter((f) => f.side === name))
  return { ...item, fixed: { before: side('before'), after: side('after') } }
}

/** Toutes les erreurs corrigées, une seule fois chacune. */
export function collectItems(entries: Entry[]): QuizItem[] {
  const byKey = new Map<string, QuizItem>()
  for (const entry of entries) {
    const faults = (entry.correction?.errors ?? []).flatMap((e) => {
      const correctPlain = plainText(e.corrected).trim()
      const original = e.original.trim()
      if (!original || !correctPlain || original === correctPlain) return []
      return [{ ...e, original, correctPlain, key: `${original}→${correctPlain}` }]
    })
    for (const e of faults) {
      const { original, correctPlain, key } = e
      const known = byKey.get(key)
      if (known) {
        // Même faute revue dans une autre entrée : on retient le jour le plus récent.
        if (!known.lastSeen || entry.id > known.lastSeen) known.lastSeen = entry.id
        continue
      }
      const passage = passageIn(entry.correction!.sourceText, original)
      byKey.set(key, {
        key,
        entryId: entry.id,
        kind: e.kind,
        original,
        corrected: e.corrected,
        correctPlain,
        explanation: e.explanation,
        passage,
        around: passage && faultsAround(passage, faults.filter((f) => f.key !== key)),
        lastSeen: entry.id,
      })
    }
  }
  return [...byKey.values()]
}

/** Nombre de jours (aujourd'hui compris) pendant lesquels une faute compte comme « récente ». */
export const RECENT_DAYS = 7

/** Premier jour (AAAA-MM-JJ) des fautes récentes, à passer à buildQuiz. */
export function recentFromDay(today: string): string {
  return addDays(today, -(RECENT_DAYS - 1))
}

const DAY = 86_400_000

/** Plus de poids aux types d'erreurs fréquents, aux ratés passés, et moins à ce qui vient d'être réussi. */
export function weightOf(
  item: QuizItem,
  kindCounts: Map<ErrorKind, number>,
  history: QuizHistory,
  now: number,
): number {
  const base = 1 + (kindCounts.get(item.kind) ?? 0)
  const h = history[item.key]
  if (!h) return base * 2
  if (now - h.last < DAY * 0.8 && h.right >= h.wrong) return base * 0.05
  if (h.wrong > h.right) return base * 3
  return base / (1 + h.right)
}

export function buildQuiz(
  items: QuizItem[],
  history: QuizHistory,
  count = 5,
  rand: () => number = Math.random,
  now = Date.now(),
  /** Si donné : les fautes vues depuis ce jour passent d'abord (S6.4), sauf celles déjà réussies aujourd'hui. */
  recentFrom?: string,
): QuizItem[] {
  items = items.filter((it) => !history[it.key]?.hidden)
  const kindCounts = new Map<ErrorKind, number>()
  for (const it of items) kindCounts.set(it.kind, (kindCounts.get(it.kind) ?? 0) + 1)

  const priority = (it: QuizItem): boolean => {
    if (!recentFrom || (it.lastSeen ?? it.entryId) < recentFrom) return false
    const h = history[it.key]
    // Une faute qu'on vient de réussir n'a plus besoin de passer en premier.
    return !(h && now - h.last < DAY * 0.8 && h.right >= h.wrong)
  }
  const pool = [...items]
  const chosen: QuizItem[] = []
  while (chosen.length < count && pool.length > 0) {
    // Fautes récentes d'abord ; quand il n'y en a plus, on pioche dans les autres.
    const tier = pool.some(priority) ? pool.filter(priority) : pool
    const weights = tier.map((it) => weightOf(it, kindCounts, history, now))
    let roll = rand() * weights.reduce((a, b) => a + b, 0)
    let index = tier.length - 1
    for (let i = 0; i < tier.length; i++) {
      roll -= weights[i]
      if (roll < 0) {
        index = i
        break
      }
    }
    chosen.push(...pool.splice(pool.indexOf(tier[index]), 1))
  }

  return chosen.map((item) => withFixes(item, history))
}

/** Ponctuation et espaces ne comptent pas ; le trait long des katakana (ー), si. */
const IGNORED = /[\s。、，．,.!?「」『』()\[\]【】・･\-—–~〜…"'“”‘’:;]/g

const bare = (s: string) => s.normalize('NFKC').replace(IGNORED, '')

/** La réponse tapée est-elle exactement la correction ? Chaque groupe de kanji peut être écrit en kana (S6.6). */
export function sameAnswer(typed: string, corrected: string): boolean {
  const answer = bare(typed)
  if (!answer) return false
  const escape = (s: string) => bare(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = parseMarkup(corrected)
    .map((s) => (s.type === 'text' ? escape(s.text) : `(?:${escape(s.base)}|${escape(s.reading)})`))
    .join('')
  return new RegExp(`^${pattern}$`).test(answer)
}

/** Ajoute une réponse à l'historique (sans modifier l'ancien). */
export function recordAnswer(history: QuizHistory, key: string, right: boolean, now = Date.now()): QuizHistory {
  const h = history[key] ?? { right: 0, wrong: 0, last: 0 }
  return {
    ...history,
    [key]: { ...h, right: h.right + (right ? 1 : 0), wrong: h.wrong + (right ? 0 : 1), last: now },
  }
}

/** Écarte une question pour de bon (« ce n'était pas une vraie erreur »). */
export function hideItem(history: QuizHistory, key: string, now = Date.now()): QuizHistory {
  const h = history[key] ?? { right: 0, wrong: 0, last: 0 }
  return { ...history, [key]: { ...h, hidden: true, last: now } }
}
