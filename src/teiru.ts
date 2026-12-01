/*
  Exercice ている / てある sur les paires transitives (S8.2). Trois situations, chacune annoncée :
  s : état qu'on constate      → N が + verbe intransitif + ている
  p : état préparé exprès      → N が + verbe transitif + てある
  a : action en train de se faire → N を + verbe transitif + ている
*/
import { conjugate } from './conj/engine'
import { groupOf } from './conj/verbs'
import type { QuizHistory, QuizQuestion } from './quiz'
import { label, linkFactor, PAIRS, ruby, shuffle, weightFrom, type TransitivityLink, type VerbPair } from './transitivity'

export type Situation = 's' | 'p' | 'a'

/**
 * Les situations qui donnent une phrase naturelle, paire par paire (clé : verbe intransitif),
 * avec les débuts de phrase de la liste des paires. Une paire absente est écartée.
 */
const NATURAL: Record<string, string> = {
  開く: 'spa', 閉まる: 'spa', つく: 'sp', 消える: 'sp', 始まる: 's', 終わる: 's', 止まる: 'sp', 動く: 'a',
  落ちる: 's', 割れる: 's', 壊れる: 's', 切れる: 'spa', 折れる: 'sa', 破れる: 'sa', 汚れる: 's', 直る: 'spa',
  治る: 'sa', 変わる: 'sp', 決まる: 'spa', 集まる: 'sa', かかる: 'spa', 入る: 'spa', 出る: 'sa', 乾く: 'spa',
  濡れる: 'spa', 燃える: 'a', 沸く: 'spa', 減る: 'a', 上がる: 'sa', 下がる: 'spa', 起きる: 'sa', 建つ: 'sa',
  並ぶ: 'spa', 乗る: 'sa', つながる: 's', 進む: 'a', 揃う: 'spa', 片付く: 'spa', 温まる: 'spa', 冷える: 'spa',
  隠れる: 'spa', 回る: 'a', 流れる: 'a', 育つ: 'a', 沈む: 's', 冷める: 'spa', 外れる: 'spa', 付く: 's',
  戻る: 'spa', 残る: 'sp', 溶ける: 'sa', 焼ける: 'spa', 煮える: 'spa', 揺れる: 'a', 倒れる: 's', 潰れる: 'spa',
  売れる: 'a', ほどける: 'sa', まとまる: 'spa', 貯まる: 'spa', 広がる: 'pa', 続く: 'a', 泊まる: 'sa', 抜ける: 'sa',
  こぼれる: 's', 焦げる: 's', 乱れる: 's', 離れる: 's', 伸びる: 'sa',
}

/** Paires écartées : leurs phrases avec ている / てある sonnent bizarre. */
export const TEIRU_EXCLUDED = new Set(PAIRS.filter((p) => !NATURAL[p.intr]).map((p) => p.intr))

export const SITUATION_FR: Record<Situation, [string, string]> = {
  s: ['État', 'on le constate'],
  p: ['État', "quelqu'un l'a préparé exprès"],
  a: ['Action', 'en train de se faire'],
}

export interface TeiruQuestion {
  key: string
  situation: Situation
  weight: number
  question: QuizQuestion
}

function te(ja: string, reading: string): string {
  return conjugate({ ja, reading, fr: '', group: groupOf(ja, reading) }, 'te')!.ja
}

function teReading(ja: string, reading: string): string {
  return conjugate({ ja, reading, fr: '', group: groupOf(ja, reading) }, 'te')!.reading
}

function explain(p: VerbPair, s: Situation): string {
  const intr = label(p.intr, p.intrReading)
  const tr = label(p.tr, p.trReading)
  if (s === 's') return `On constate le résultat : が + verbe intransitif (${intr}) + ている.`
  if (s === 'p') return `Quelqu'un l'a fait exprès et ça reste : が + verbe transitif (${tr}) + てある.`
  return `Quelqu'un est en train de le faire : を + verbe transitif (${tr}) + ている.`
}

export function teiruQuestions(
  history: QuizHistory,
  deck: Set<string>,
  links: TransitivityLink[],
  rand: () => number,
  now: number,
): TeiruQuestion[] {
  const out: TeiruQuestion[] = []
  for (const p of PAIRS) {
    const allowed = NATURAL[p.intr]
    if (!allowed) continue
    const factor = (deck.has(p.intr) || deck.has(p.tr) ? 1.6 : 1) * linkFactor(links, p)
    const intr = te(p.intr, p.intrReading)
    const tr = te(p.tr, p.trReading)
    const options = [`${intr}いる`, `${tr}いる`, `${tr}ある`, `${intr}ある`]
    for (const s of ['s', 'p', 'a'] as const) {
      const key = `ta|${p.intr}|${s}`
      if (!allowed.includes(s) || history[key]?.hidden) continue
      const frame = s === 's' ? p.intrFrame : s === 'a' ? p.trFrame : p.trFrame.replace(/を$/, 'が')
      const right = options[s === 's' ? 0 : s === 'a' ? 1 : 2]
      const [ja, reading] = s === 's' ? [p.intr, p.intrReading] : [p.tr, p.trReading]
      const end = s === 'p' ? 'ある' : 'いる'
      out.push({
        key,
        situation: s,
        weight: weightFrom(3 * factor, key, history, now),
        question: {
          item: {
            key,
            entryId: '',
            kind: 'grammaire',
            original: options.find((o) => o !== right)!,
            corrected: ruby(te(ja, reading) + end, teReading(ja, reading) + end),
            correctPlain: right,
            explanation: explain(p, s),
            context: `${frame}＿＿＿。`,
          },
          options: shuffle(options, rand),
        },
      })
    }
  }
  return out
}

/** Nombre maximal de questions ratées reprises en tête d'une série. */
const MISSED_PER_SERIES = 4

/** Une série : les questions ratées d'abord, puis les trois situations à tour de rôle, une question par paire. */
export function buildTeiruDrill(
  history: QuizHistory,
  deck: Set<string>,
  links: TransitivityLink[],
  count = 10,
  rand: () => number = Math.random,
  now = Date.now(),
): QuizQuestion[] {
  const pool = teiruQuestions(history, deck, links, rand, now)
  const chosen: TeiruQuestion[] = []
  const used = new Set<string>()
  const free = (q: TeiruQuestion) => !used.has(q.key.split('|')[1])
  const draw = (from: TeiruQuestion[]): boolean => {
    const left = from.filter(free)
    if (left.length === 0) return false
    let roll = rand() * left.reduce((a, c) => a + c.weight, 0)
    const picked = left.find((c) => (roll -= c.weight) < 0) ?? left[left.length - 1]
    chosen.push(picked)
    used.add(picked.key.split('|')[1])
    return true
  }
  const missed = pool.filter((q) => (history[q.key]?.wrong ?? 0) > (history[q.key]?.right ?? 0))
  while (chosen.length < Math.min(count, MISSED_PER_SERIES) && draw(missed));
  while (chosen.length < count) {
    // La situation la moins représentée passe en premier.
    const order = shuffle(['s', 'p', 'a'] as Situation[], rand).sort(
      (a, b) => chosen.filter((c) => c.situation === a).length - chosen.filter((c) => c.situation === b).length,
    )
    if (!order.some((s) => draw(pool.filter((q) => q.situation === s)))) break
  }
  return shuffle(chosen, rand).map((c) => c.question)
}

/** Les mêmes questions pour « J'ai 2 minutes », qui n'en prend qu'une ou deux : les ratées en tête. */
export function buildTeiruSlots(
  history: QuizHistory,
  deck: Set<string>,
  links: TransitivityLink[],
  count: number,
  rand: () => number = Math.random,
  now = Date.now(),
): QuizQuestion[] {
  const missed = (q: QuizQuestion) => (history[q.item.key]?.wrong ?? 0) > (history[q.item.key]?.right ?? 0)
  const list = buildTeiruDrill(history, deck, links, count, rand, now)
  return [...list.filter(missed), ...list.filter((q) => !missed(q))]
}
