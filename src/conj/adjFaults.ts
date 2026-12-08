/**
 * Questions d'adjectifs tirées de tes entrées (S9.7) : quand une correction de conjugaison porte sur un adjectif
 * de la liste, la question « adjectif × forme » passe devant. Tout se fait sur le téléphone, sans appel à l'API.
 *
 * Même règle que pour les verbes : mieux vaut manquer une faute que proposer une mauvaise question.
 */
import { plainText } from '../furigana'
import type { Entry } from '../types'
import { ADJ_FORMS, ADJECTIVES, adjKey, conjugateAdj, type AdjFault, type Adjective, type AdjFormId } from './adjectives'
import { changedRange } from './faults'

const HAS_KANJI = /\p{Script=Han}/u
/** En dessous, une lecture en kana se confond trop vite avec autre chose (いたくない : « ne pas vouloir être là »). */
const MIN_KANA_READING = 4
/** Mots qu'on colle devant un adjectif sans en faire un mot composé. */
const ADVERB = /(今日|昨日|明日|毎日|毎朝|今朝|昨夜|最近|全部|全然|本当|一番|結構|大分|相当|一人|二人|朝|夜)$/

interface Candidate {
  adj: Adjective
  form: AdjFormId
  text: string
  /** Longueur du radical : la correction doit toucher ce qui vient après. */
  stem: number
  /** Trouvée telle qu'on l'écrit d'habitude, et pas seulement par sa lecture. */
  written: boolean
}

/** La partie qui change d'une forme à l'autre : くなかった, じゃない, で… */
function tailLength(adj: Adjective, text: string, form: AdjFormId): number {
  if (adj.type === 'i') return conjugateAdj(adj, form).reading.length - (adj.reading.length - 1)
  if (text.includes('じゃ')) return text.length - text.lastIndexOf('じゃ')
  return conjugateAdj(adj, form).reading.length - adj.reading.length
}

const CANDIDATES: Candidate[] = ADJECTIVES.flatMap((adj) =>
  ADJ_FORMS.flatMap(({ id: form }) => {
    // よく veut aussi dire « souvent » ou « bien » : on ne le compte pas comme une faute sur いい.
    if (adj.reading === 'いい' && form === 'adverb') return []
    const c = conjugateAdj(adj, form)
    return [...new Set([c.ja, c.reading, ...c.alternatives])]
      .filter((text) => {
        // Écrit en kana alors qu'il a des kanji : seulement si la lecture est assez longue pour être sûre.
        if (HAS_KANJI.test(text) || !HAS_KANJI.test(adj.ja)) return true
        return adj.reading.length >= MIN_KANA_READING
      })
      .map((text) => ({ adj, form, text, stem: text.length - tailLength(adj, text, form), written: text === c.ja || HAS_KANJI.test(text) }))
  }),
)

function startsWord(text: string, at: number, c: Candidate): boolean {
  const before = text.slice(0, at)
  if (before === '' || /[\p{P}\s]$/u.test(before)) return true
  // かっこよかった, 心地よかった : いい ne se reconnaît qu'après une particule.
  if (c.adj.reading === 'いい' && !HAS_KANJI.test(c.text[0])) return /[はがも]$/.test(before)
  // 気楽, 大好き : un kanji collé devant fait un autre mot.
  if (HAS_KANJI.test(c.text[0])) return !HAS_KANJI.test(before.slice(-1)) || ADVERB.test(before)
  return !HAS_KANJI.test(before.slice(-1)) ? /[はがもにへでとてのくりしん]$/.test(before) : ADVERB.test(before)
}

/** La suite du texte ne transforme pas la forme en une autre (だったら, でした, くなければ…). */
function endsForm(c: Candidate, text: string, end: number): boolean {
  const after = text.slice(end)
  if (c.form === 'past' || c.form === 'pastNeg') return !/^[らり]/.test(after)
  if (c.form === 'te' && c.adj.type === 'na') return !/^(す|した|しょ|は|も|あ|ない|なかった|なく|ございます)/.test(after)
  if (c.form === 'adverb') return c.adj.type === 'i' ? !/^(な(い|かった|けれ|く|さ)|て|は|も|あ)/.test(after) : !/^[はも]/.test(after)
  return true
}

interface Match extends Candidate {
  start: number
  end: number
}

/** Les formes d'adjectifs que cette correction a rétablies. */
function matchesIn(original: string, corrected: string): Match[] {
  const [from, to] = changedRange(original, corrected)
  const found: Match[] = []
  for (const c of CANDIDATES) {
    // Une forme déjà écrite telle quelle n'était pas la faute.
    if (original.includes(c.text)) continue
    for (let start = corrected.indexOf(c.text); start >= 0; start = corrected.indexOf(c.text, start + 1)) {
      const end = start + c.text.length
      // La correction doit toucher la terminaison, pas seulement un mot voisin.
      if (from > end || to < start + c.stem) continue
      if (!startsWord(corrected, start, c) || !endsForm(c, corrected, end)) continue
      found.push({ ...c, start, end })
    }
  }
  // La forme la plus longue l'emporte (高くなかった plutôt que 高く).
  found.sort((a, b) => b.end - b.start - (a.end - a.start))
  const taken: [number, number][] = []
  const kept: Match[] = []
  for (const m of found) {
    if (taken.some(([start, end]) => m.start < end && start < m.end)) continue
    taken.push([m.start, m.end])
    // Deux adjectifs possibles (やさしい : facile ou gentil) : l'écriture passe avant la lecture, sinon rien.
    const rivals = found.filter((r) => r.start === m.start && r.end === m.end)
    const written = rivals.filter((r) => r.written)
    const pool = written.length > 0 ? written : rivals
    if (new Set(pool.map((r) => r.adj)).size === 1) kept.push(pool[0])
  }
  return kept
}

/** Une faute par question (la plus récente), de la plus récente à la plus ancienne. */
export function adjectiveFaults(entries: Entry[]): AdjFault[] {
  const byKey = new Map<string, AdjFault>()
  for (const entry of entries) {
    const correction = entry.correction
    if (!correction) continue
    for (const error of correction.errors ?? []) {
      if (error.kind !== 'conjugaison' || !error.original || !error.corrected) continue
      for (const m of matchesIn(error.original, plainText(error.corrected))) {
        const key = adjKey(m.adj, m.form)
        const known = byKey.get(key)
        if (known && known.at >= correction.createdAt) continue
        byKey.set(key, { adj: m.adj, form: m.form, entryId: entry.id, original: error.original, at: correction.createdAt })
      }
    }
  }
  return [...byKey.values()].sort((a, b) => b.at - a.at)
}
