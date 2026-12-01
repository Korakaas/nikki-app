import { addDays } from '../format'
import { conjugate, FORMS, isTricky, MAX_STAGE, type FormId, type Verb } from './engine'

/** Une carte = un verbe × une forme (ou × « quel groupe ? »). */
export interface Card {
  /** 0 = à revoir tout de suite, 5 = bien acquise. */
  box: number
  /** Jour de la prochaine révision (YYYY-MM-DD). */
  due: string
  right: number
  wrong: number
  last: number
}

export interface ConjState {
  cards: Record<string, Card>
  /** Paliers de formes débloqués (1 à 4). */
  stage: number
  /** Dernières réponses écrites (vrai = juste), pour décider du déblocage. */
  recent: boolean[]
  /** Verbes retirés (mauvais groupe, mauvaise lecture…). */
  hidden: string[]
}

export const EMPTY_CONJ: ConjState = { cards: {}, stage: 1, recent: [], hidden: [] }

/** Jours avant la prochaine révision, selon la boîte atteinte. */
export const INTERVALS = [0, 1, 3, 7, 14, 30]
export const ACQUIRED_BOX = 4
export const UNLOCK_WINDOW = 20
const UNLOCK_RATE = 0.75
/** Bonnes réponses qu'il faut parmi les dernières (15 sur 20). */
export const UNLOCK_RIGHT = Math.ceil(UNLOCK_WINDOW * UNLOCK_RATE)

export const GROUP_FORM = 'group'
export type CardForm = FormId | typeof GROUP_FORM

export function cardKey(verb: Verb, form: CardForm): string {
  return `${verb.ja}|${form}`
}

export function cardVerb(key: string): string {
  return key.slice(0, key.lastIndexOf('|'))
}

export function cardForm(key: string): string {
  return key.slice(key.lastIndexOf('|') + 1)
}

export function normalizeConj(raw: Partial<ConjState> | undefined | null): ConjState {
  if (!raw || typeof raw !== 'object') return { ...EMPTY_CONJ, cards: {}, recent: [], hidden: [] }
  return {
    cards: raw.cards && typeof raw.cards === 'object' ? raw.cards : {},
    stage: Math.min(MAX_STAGE, Math.max(1, Number(raw.stage) || 1)),
    recent: Array.isArray(raw.recent) ? raw.recent.filter((x) => typeof x === 'boolean').slice(-UNLOCK_WINDOW) : [],
    hidden: Array.isArray(raw.hidden) ? raw.hidden.filter((x) => typeof x === 'string') : [],
  }
}

/** Moment de la dernière réponse écrite (les questions « quel groupe ? » ne comptent pas dans `recent`). */
function lastAnswer(state: ConjState): number {
  return Object.entries(state.cards).reduce((max, [key, c]) => (cardForm(key) === GROUP_FORM ? max : Math.max(max, c.last)), 0)
}

/**
 * Les dernières réponses à garder (S16.6) : celles du palier le plus haut ; au même palier, celles du côté
 * qui a répondu le plus récemment ; à égalité (même sauvegarde), la liste la plus complète.
 */
function mergeRecent(mine: ConjState, theirs: ConjState): boolean[] {
  if (mine.stage !== theirs.stage) return mine.stage > theirs.stage ? mine.recent : theirs.recent
  const gap = lastAnswer(mine) - lastAnswer(theirs)
  if (gap !== 0) return gap > 0 ? mine.recent : theirs.recent
  return theirs.recent.length > mine.recent.length ? theirs.recent : mine.recent
}

/** Fusion de deux appareils : carte la plus récente, palier le plus haut et ses réponses, retraits cumulés. */
export function mergeConj(mine: ConjState, theirs: ConjState): ConjState {
  const cards = { ...mine.cards }
  for (const [key, c] of Object.entries(theirs.cards)) {
    if (!cards[key] || cards[key].last < c.last) cards[key] = c
  }
  return {
    cards,
    stage: Math.max(mine.stage, theirs.stage),
    recent: mergeRecent(mine, theirs),
    hidden: [...new Set([...mine.hidden, ...theirs.hidden])],
  }
}

/** Formes accessibles au palier courant. */
export function unlockedForms(state: ConjState): FormId[] {
  return FORMS.filter((f) => f.stage <= state.stage).map((f) => f.id)
}

/** Enregistre une réponse : bonne → boîte suivante, mauvaise → retour à la boîte 0. */
export function answerCard(
  state: ConjState,
  key: string,
  right: boolean,
  today: string,
  now = Date.now(),
): ConjState {
  const old = state.cards[key]
  const box = right ? Math.min(INTERVALS.length - 1, (old?.box ?? 0) + 1) : 0
  const card: Card = {
    box,
    due: addDays(today, INTERVALS[box]),
    right: (old?.right ?? 0) + (right ? 1 : 0),
    wrong: (old?.wrong ?? 0) + (right ? 0 : 1),
    last: now,
  }
  let next: ConjState = { ...state, cards: { ...state.cards, [key]: card } }
  if (cardForm(key) !== GROUP_FORM) {
    next = { ...next, recent: [...state.recent, right].slice(-UNLOCK_WINDOW) }
    next = unlockIfReady(next)
  }
  return next
}

/** Passe au palier suivant quand les 20 dernières réponses sont justes à 75 % ou plus. */
export function unlockIfReady(state: ConjState): ConjState {
  if (state.stage >= MAX_STAGE || !isReady(state.recent)) return state
  return { ...state, stage: state.stage + 1, recent: [] }
}

function isReady(recent: boolean[]): boolean {
  return recent.length >= UNLOCK_WINDOW && recent.filter(Boolean).length / recent.length >= UNLOCK_RATE
}

export interface UnlockProgress {
  /** Formes du palier suivant. */
  forms: FormId[]
  /** Bonnes réponses à la suite qui débloqueraient ce palier (« au plus tôt »). */
  needed: number
  /** Réponses justes parmi les dernières réponses comptées, et leur nombre. */
  right: number
  answered: number
}

/** Où en est le déblocage du palier suivant (S9.5), ou `null` quand tout est débloqué. */
export function unlockProgress(state: ConjState): UnlockProgress | null {
  if (state.stage >= MAX_STAGE) return null
  // On rejoue la règle en n'ajoutant que des bonnes réponses : le nombre annoncé ne peut pas s'en écarter.
  let recent = state.recent
  let needed = 0
  do {
    recent = [...recent, true].slice(-UNLOCK_WINDOW)
    needed++
  } while (!isReady(recent))
  return {
    forms: FORMS.filter((f) => f.stage === state.stage + 1).map((f) => f.id),
    needed,
    right: state.recent.filter(Boolean).length,
    answered: state.recent.length,
  }
}

export function unlockAll(state: ConjState): ConjState {
  return { ...state, stage: MAX_STAGE, recent: [] }
}

export function hideVerb(state: ConjState, ja: string): ConjState {
  return state.hidden.includes(ja) ? state : { ...state, hidden: [...state.hidden, ja] }
}

export function restoreVerbs(state: ConjState): ConjState {
  return { ...state, hidden: [] }
}

export interface SessionItem {
  verb: Verb
  form: CardForm
  /** Carte déjà vue (révision) ou nouvelle. */
  fresh: boolean
  /** Carte tirée d'une entrée : le jour, et ce qui y était écrit (S9.2). */
  fault?: { entryId: string; original: string }
}

/** Faute de conjugaison relevée dans une entrée sur un verbe connu (voir faults.ts). */
export interface JournalFault {
  verb: Verb
  form: FormId
  entryId: string
  original: string
  /** Moment de la correction qui l'a relevée. */
  at: number
}

/** Poids d'un verbe pour les nouvelles cartes : groupes équilibrés, pièges favorisés. */
function verbWeight(v: Verb, form: CardForm): number {
  const base = v.group === 'godan' ? 40 : v.group === 'ichidan' ? 40 : v.group === 'kuru' ? 20 : 8
  const tricky = isTricky(v) ? (form === GROUP_FORM ? 4 : 2) : 1
  return base * tricky
}

function pickWeighted<T>(items: T[], weight: (t: T) => number, rnd: () => number): T {
  const total = items.reduce((s, t) => s + weight(t), 0)
  let r = rnd() * total
  for (const t of items) {
    r -= weight(t)
    if (r <= 0) return t
  }
  return items[items.length - 1]
}

function isAvailable(state: ConjState, verb: Verb, form: CardForm): boolean {
  if (state.hidden.includes(verb.ja)) return false
  return form === GROUP_FORM || conjugate(verb, form) !== null
}

/** Cartes à revoir aujourd'hui (en retard d'abord, puis boîte la plus basse). */
export function dueItems(
  state: ConjState,
  verbs: Verb[],
  today: string,
  kind: 'form' | 'group',
): SessionItem[] {
  const byJa = new Map(verbs.map((v) => [v.ja, v]))
  const unlocked = new Set<string>(unlockedForms(state))
  const out: { item: SessionItem; due: string; box: number }[] = []
  for (const [key, c] of Object.entries(state.cards)) {
    const form = cardForm(key)
    if (kind === 'group' ? form !== GROUP_FORM : form === GROUP_FORM || !unlocked.has(form)) continue
    if (c.due > today) continue
    const verb = byJa.get(cardVerb(key))
    if (!verb || !isAvailable(state, verb, form as CardForm)) continue
    out.push({ item: { verb, form: form as CardForm, fresh: false }, due: c.due, box: c.box })
  }
  out.sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.box - b.box))
  return out.map((o) => o.item)
}

/** Les fautes pas encore retravaillées : aucune réponse sur la carte depuis la correction. */
export function pendingFaults(state: ConjState, verbs: Verb[], faults: JournalFault[]): JournalFault[] {
  const byJa = new Map(verbs.map((v) => [v.ja, v]))
  return faults.filter((f) => {
    const verb = byJa.get(f.verb.ja)
    if (!verb || !isAvailable(state, verb, f.form)) return false
    const card = state.cards[cardKey(verb, f.form)]
    return !card || card.last < f.at
  })
}

/**
 * Cartes de formes à faire aujourd'hui : d'abord celles tirées de tes entrées (même si la forme
 * n'est pas encore débloquée), puis les révisions dues.
 */
export function formDue(state: ConjState, verbs: Verb[], today: string, faults: JournalFault[] = []): SessionItem[] {
  const first: SessionItem[] = pendingFaults(state, verbs, faults).map((f) => ({
    verb: f.verb,
    form: f.form,
    fresh: !state.cards[cardKey(f.verb, f.form)],
    fault: { entryId: f.entryId, original: f.original },
  }))
  const taken = new Set(first.map((i) => cardKey(i.verb, i.form)))
  return [...first, ...dueItems(state, verbs, today, 'form').filter((i) => !taken.has(cardKey(i.verb, i.form)))]
}

/** Construit une séance : les cartes tirées de tes entrées, les révisions dues, puis des cartes nouvelles. */
export function buildSession(
  state: ConjState,
  verbs: Verb[],
  today: string,
  kind: 'form' | 'group',
  size = 10,
  rnd: () => number = Math.random,
  faults: JournalFault[] = [],
): SessionItem[] {
  const session = (kind === 'form' ? formDue(state, verbs, today, faults) : dueItems(state, verbs, today, kind)).slice(0, size)
  const taken = new Set(session.map((s) => cardKey(s.verb, s.form)))
  const forms: CardForm[] = kind === 'group' ? [GROUP_FORM] : unlockedForms(state)
  // Les verbes de base ne sont jamais tirés au hasard (S9.6) : seules tes fautes les font entrer.
  const pool = verbs.filter((v) => !v.base && !state.hidden.includes(v.ja))
  let guard = 0
  while (session.length < size && guard++ < size * 60 && pool.length > 0) {
    const form = forms[Math.floor(rnd() * forms.length)]
    const verb = pickWeighted(pool, (v) => verbWeight(v, form), rnd)
    const key = cardKey(verb, form)
    if (taken.has(key) || state.cards[key] || !isAvailable(state, verb, form)) continue
    taken.add(key)
    session.push({ verb, form, fresh: true })
  }
  // Mélange léger : les cartes dues ne sont pas toutes devant les nouvelles. Celles de tes entrées restent en tête.
  const head = session.filter((i) => i.fault).length
  for (let i = session.length - 1; i > head; i--) {
    const j = head + Math.floor(rnd() * (i - head + 1))
    ;[session[i], session[j]] = [session[j], session[i]]
  }
  return session
}

export interface ConjStats {
  seen: number
  acquired: number
  due: number
  /** Verbes sur lesquels tu te trompes le plus. */
  resistant: { verb: Verb; wrong: number; right: number }[]
  groupRight: number
  groupWrong: number
}

export function conjStats(state: ConjState, verbs: Verb[], today: string, faults: JournalFault[] = []): ConjStats {
  const byJa = new Map(verbs.map((v) => [v.ja, v]))
  let seen = 0
  let acquired = 0
  let groupRight = 0
  let groupWrong = 0
  const perVerb = new Map<string, { wrong: number; right: number }>()
  for (const [key, c] of Object.entries(state.cards)) {
    const ja = cardVerb(key)
    if (!byJa.has(ja) || state.hidden.includes(ja)) continue
    if (cardForm(key) === GROUP_FORM) {
      groupRight += c.right
      groupWrong += c.wrong
    } else {
      seen++
      if (c.box >= ACQUIRED_BOX) acquired++
    }
    const p = perVerb.get(ja) ?? { wrong: 0, right: 0 }
    p.wrong += c.wrong
    p.right += c.right
    perVerb.set(ja, p)
  }
  const resistant = [...perVerb.entries()]
    .filter(([, p]) => p.wrong >= 2 && p.wrong >= p.right * 0.5)
    .sort((a, b) => b[1].wrong - b[1].right - (a[1].wrong - a[1].right))
    .slice(0, 6)
    .map(([ja, p]) => ({ verb: byJa.get(ja)!, ...p }))
  return {
    seen,
    acquired,
    due: formDue(state, verbs, today, faults).length + dueItems(state, verbs, today, 'group').length,
    resistant,
    groupRight,
    groupWrong,
  }
}
