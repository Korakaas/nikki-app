/*
  La séance du jour (S18.23, S18.24) : un parcours d'étapes, une par exercice, que l'appli compose seule.

  Chaque étape a 3 questions d'habitude, jusqu'à 5 quand il y a des choses à revoir (jamais plus que ce qui
  existe). Le parcours est fixé au départ de la séance ; chaque réponse est comptée tout de suite, donc on peut
  s'arrêter à tout moment et reprendre où on en était. Rien n'est noté, rien ne « casse ».
*/

export type StageId = 'conjugation' | 'adjective' | 'particle' | 'transitivity' | 'teiru' | 'yarimorai' | 'errors' | 'point'

/** Les étapes, dans l'ordre du parcours. */
export const STAGES: { id: StageId; ja: string; fr: string }[] = [
  { id: 'conjugation', ja: '活用', fr: 'Conjugaison' },
  { id: 'adjective', ja: '形容', fr: 'Adjectifs' },
  { id: 'particle', ja: '助詞', fr: 'Particules' },
  { id: 'transitivity', ja: '自他', fr: 'Transitif / intransitif' },
  { id: 'teiru', ja: '状態', fr: 'ている / てある' },
  { id: 'yarimorai', ja: '授受', fr: 'Qui fait pour qui ?' },
  { id: 'errors', ja: '誤り', fr: 'Tes erreurs' },
  { id: 'point', ja: '練', fr: 'Point du jour' },
]

export const MIN_SIZE = 3
export const MAX_SIZE = 5

/** Questions d'une étape : 3, plus une par chose à revoir (jusqu'à 5), sans dépasser ce qui existe. */
export function stageSize(available: number, toReview: number): number {
  if (available <= 0) return 0
  const wanted = MIN_SIZE + Math.min(Math.max(toReview, 0), MAX_SIZE - MIN_SIZE)
  return Math.min(available, wanted)
}

export interface PlanStage {
  id: StageId
  size: number
  answered: number
}

/** Une bonne réponse de la séance, pour l'écran de fin (S7.8). */
export interface Win {
  ja: string
  stage: StageId
  /** Ratée auparavant. */
  again: boolean
}

export interface SeanceState {
  day: string
  plan: PlanStage[]
  /** Les réussites de la séance ; absent d'une séance gardée avant S7.8. */
  wins?: Win[]
}

/** Garde une réussite (une seule fois chacune). */
export function addWin(state: SeanceState, win: Win): SeanceState {
  const wins = state.wins ?? []
  if (wins.some((x) => x.ja === win.ja && x.stage === win.stage)) return state
  return { ...state, wins: [...wins, win] }
}

/** Une nouvelle séance : seules les étapes qui ont des questions y figurent, dans l'ordre du parcours. */
export function newSeance(day: string, sizes: Partial<Record<StageId, number>>): SeanceState {
  const plan: PlanStage[] = []
  for (const s of STAGES) {
    const size = sizes[s.id] ?? 0
    if (size > 0) plan.push({ id: s.id, size: Math.min(size, MAX_SIZE), answered: 0 })
  }
  return { day, plan }
}

export function totalQuestions(state: SeanceState): number {
  return state.plan.reduce((n, p) => n + p.size, 0)
}

/** Une réponse de plus dans l'étape (sans jamais dépasser sa taille). L'état reçu n'est pas modifié. */
export function recordAnswer(state: SeanceState, id: StageId): SeanceState {
  return {
    ...state,
    plan: state.plan.map((p) => (p.id === id ? { ...p, answered: Math.min(p.size, p.answered + 1) } : p)),
  }
}

/** L'étape terminée d'un coup (la réserve de questions s'est épuisée avant la taille prévue). */
export function finishStage(state: SeanceState, id: StageId): SeanceState {
  return { ...state, plan: state.plan.map((p) => (p.id === id ? { ...p, answered: p.size } : p)) }
}

/** La première étape pas finie, avec ce qu'il lui reste ; null quand tout est fait. */
export function nextStage(state: SeanceState): { id: StageId; remaining: number; size: number } | null {
  const p = state.plan.find((x) => x.answered < x.size)
  return p ? { id: p.id, remaining: p.size - p.answered, size: p.size } : null
}

export function isFinished(state: SeanceState): boolean {
  return nextStage(state) === null
}

/** Où en est une étape : faite, en cours (la prochaine), à venir, ou absente du parcours. */
export function stageStatus(state: SeanceState, id: StageId): 'done' | 'now' | 'todo' | 'absent' {
  const p = state.plan.find((x) => x.id === id)
  if (!p) return 'absent'
  if (p.answered >= p.size) return 'done'
  return nextStage(state)?.id === id ? 'now' : 'todo'
}

/** Relit une séance gardée : celle d'aujourd'hui seulement, et seulement si elle est lisible. */
export function readSeance(raw: unknown, today: string): SeanceState | null {
  if (!raw || typeof raw !== 'object') return null
  const { day, plan } = raw as { day?: unknown; plan?: unknown }
  if (day !== today || !Array.isArray(plan)) return null
  const known = new Set<string>(STAGES.map((s) => s.id))
  const out: PlanStage[] = []
  for (const p of plan) {
    if (!p || typeof p !== 'object') return null
    const { id, size, answered } = p as { id?: unknown; size?: unknown; answered?: unknown }
    if (typeof id !== 'string' || !known.has(id)) return null
    const n = typeof size === 'number' && Number.isFinite(size) ? Math.min(MAX_SIZE, Math.max(1, Math.round(size))) : MIN_SIZE
    const a = typeof answered === 'number' && Number.isFinite(answered) ? Math.min(n, Math.max(0, Math.round(answered))) : 0
    out.push({ id: id as StageId, size: n, answered: a })
  }
  const kept = (raw as { wins?: unknown }).wins
  const wins = Array.isArray(kept)
    ? kept.filter((x): x is Win => !!x && typeof x.ja === 'string' && typeof x.stage === 'string' && known.has(x.stage) && typeof x.again === 'boolean')
    : []
  return { day, plan: out, ...(wins.length > 0 ? { wins } : {}) }
}
