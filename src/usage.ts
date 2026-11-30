import type { UsageCounter, UsageLog } from './db'

/** Tarifs en dollars par million de jetons (entrée, sortie), pour des requêtes de moins de 100 000 jetons. */
export function pricesFor(model: string): { input: number; output: number } {
  if (/haiku/i.test(model)) return { input: 0.1, output: 0.5 }
  // Sonnet 5.5, et par défaut pour un modèle qu'on ne connaît pas.
  return { input: 2, output: 10 }
}

export const KIND_LABEL: Record<string, string> = {
  correction: 'corrections',
  'correction-courte': 'corrections courtes',
  review: 'bilans',
  link: 'défis de traduction',
  answer: 'questions sur la correction',
  unblock: 'coups de pouce',
  phrases: '« Comment dit-on… ? »',
  autre: 'autres',
}

/** Les fonctions de l'appli, pour le budget visible (S12.3) : chaque type d'appel compté appartient à l'une d'elles. */
export const FUNCTIONS: { id: string; label: string; kinds: string[] }[] = [
  { id: 'correction', label: 'Correction', kinds: ['correction', 'correction-courte'] },
  { id: 'idees', label: 'Idées et coups de pouce', kinds: ['link', 'unblock', 'phrases'] },
  { id: 'discussion', label: 'Discussion sur la correction', kinds: ['answer'] },
  { id: 'bilan', label: 'Bilan', kinds: ['review'] },
]

export interface FunctionCost {
  id: string
  label: string
  calls: number
  cost: number
  /** Relances pour les furigana parmi ces appels (S3.6) ; absent s'il n'y en a pas. */
  furigana?: { count: number; cost: number }
}

/**
 * Le coût du mois réparti par fonction. Tout appel compté entre dans une ligne : ceux qu'on ne
 * connaît pas vont dans « Autres » (ligne rendue seulement s'il y en a), donc le total est toujours juste.
 */
export function costByFunction(log: UsageLog, month: string): FunctionCost[] {
  const slot = log[month] ?? {}
  const known = new Set(FUNCTIONS.flatMap((f) => f.kinds))
  const costOfCounter = (c: UsageCounter) => c.cost ?? costOf(c.input, c.output)
  const rows: FunctionCost[] = FUNCTIONS.map((f) => {
    let calls = 0
    let cost = 0
    let retries = 0
    let retryCost = 0
    for (const k of f.kinds) {
      const c = slot[k]
      if (!c) continue
      calls += c.calls
      cost += costOfCounter(c)
      retries += c.furigana ?? 0
      retryCost += c.furiganaCost ?? 0
    }
    return { id: f.id, label: f.label, calls, cost, ...(retries > 0 ? { furigana: { count: retries, cost: retryCost } } : {}) }
  })
  let calls = 0
  let cost = 0
  for (const [k, c] of Object.entries(slot)) {
    if (known.has(k)) continue
    calls += c.calls
    cost += costOfCounter(c)
  }
  if (calls > 0) rows.push({ id: 'autres', label: 'Autres', calls, cost })
  return rows
}

export interface MonthUsage {
  month: string
  calls: number
  input: number
  output: number
  /** Dollars, d'après le tarif indicatif. */
  cost: number
  byKind: [string, UsageCounter][]
}

export function costOf(input: number, output: number, model = ''): number {
  const p = pricesFor(model)
  return (input / 1_000_000) * p.input + (output / 1_000_000) * p.output
}

export function monthUsage(log: UsageLog, month: string): MonthUsage {
  const slot = log[month] ?? {}
  let calls = 0
  let input = 0
  let output = 0
  let cost = 0
  for (const c of Object.values(slot)) {
    calls += c.calls
    input += c.input
    output += c.output
    cost += c.cost ?? costOf(c.input, c.output)
  }
  return {
    month,
    calls,
    input,
    output,
    cost,
    byKind: Object.entries(slot).sort((a, b) => b[1].calls - a[1].calls),
  }
}

export function monthId(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function previousMonthId(d = new Date()): string {
  return monthId(new Date(d.getFullYear(), d.getMonth() - 1, 1))
}

export function formatCost(dollars: number): string {
  if (dollars === 0) return '0 $'
  if (dollars < 0.01) return '< 0,01 $'
  return `${dollars.toFixed(2).replace('.', ',')} $`
}

/** Part du plafond atteinte (0 à plus de 1) ; 0 si aucun plafond valable. */
export function capShare(cost: number, cap: number): number {
  return cap > 0 ? cost / cap : 0
}

/** Seuil du message doux : 80 % du plafond du mois. */
export const CAP_ALERT_SHARE = 0.8

const CAP_SEEN_KEY = 'nikki-cap-notice'

export function capNoticeSeen(month = monthId()): boolean {
  try {
    return localStorage.getItem(CAP_SEEN_KEY) === month
  } catch {
    return false
  }
}

export function markCapNoticeSeen(month = monthId()): void {
  try {
    localStorage.setItem(CAP_SEEN_KEY, month)
  } catch {
    /* stockage indisponible : le message pourra réapparaître, sans conséquence */
  }
}

/** Coût d'une correction complète quand rien n'a encore été mesuré (mesuré au Sprint 2 : environ 0,027 $). */
export const FULL_COST_DEFAULT = 0.027
/** La correction courte coûte environ la moitié : estimation tant qu'on n'a pas de mesure. */
export const SHORT_SHARE = 0.55
/** Nombre de corrections par mois pour l'estimation : une par jour. */
export const CORRECTIONS_PER_MONTH = 30

export interface CorrectionCosts {
  full: number
  short: number
  fullMeasured: boolean
  shortMeasured: boolean
}

/** Coût moyen d'une correction, mesuré sur tous les mois quand il y a assez d'appels, estimé sinon. */
export function correctionCosts(log: UsageLog): CorrectionCosts {
  const sum = (kind: string) => {
    let calls = 0
    let cost = 0
    for (const month of Object.values(log)) {
      const c = month[kind]
      if (!c) continue
      // Une relance pour les furigana coûte, mais ce n'est pas une correction de plus.
      calls += Math.max(0, c.calls - (c.furigana ?? 0))
      cost += c.cost ?? costOf(c.input, c.output)
    }
    return { calls, cost }
  }
  const f = sum('correction')
  const s = sum('correction-courte')
  const fullMeasured = f.calls >= 2
  const full = fullMeasured ? f.cost / f.calls : FULL_COST_DEFAULT
  const shortMeasured = s.calls >= 2
  const short = shortMeasured ? s.cost / s.calls : full * SHORT_SHARE
  return { full, short, fullMeasured, shortMeasured }
}
