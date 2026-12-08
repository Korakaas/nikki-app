/**
 * Cartes tirées de tes entrées (S9.2, S9.6) : quand une correction de conjugaison porte sur un verbe connu
 * (de ton deck, ou de la liste des verbes de base),
 * la carte « verbe × forme » correspondante passe devant. Tout se fait sur le téléphone, sans appel à l'API.
 *
 * Règle suivie : mieux vaut manquer une faute que proposer une mauvaise carte.
 */
import { plainText } from '../furigana'
import type { Entry } from '../types'
import { conjugate, FORMS, type FormId, type Verb } from './engine'
import { cardKey, type JournalFault } from './srs'

/** Devant un kanji, un autre kanji ou un radical (思い出す, 食べ始める) signale un mot composé. */
const COMPOUND = /(\p{Script=Han}|\p{Script=Han}[いきぎしじちにびみりえけげせてねべめれ])$/u
/** Mots de temps ou de manière qu'on colle au verbe : ils n'en font pas un mot composé. */
const ADVERB = /(今日|昨日|明日|毎日|毎朝|毎晩|今朝|今晩|今夜|昨夜|先週|毎週|最近|全部|一緒|一人|二人)$/
/** Un verbe écrit en kana ne se repère qu'en début de passage, après une ponctuation ou après une particule. */
const KANA_BOUNDARY = /(^|[\p{P}\s]|[をがはにへも])$/u
const PHRASE_END = /^($|[\p{P}\s])/u
/** てはならない, なくちゃならない : なる n'y veut plus dire « devenir ». */
const FIXED_NARU = /(ては|ちゃ|じゃ|にほか)$/
const HAS_KANJI = /\p{Script=Han}/u

function startsWord(text: string, at: number, candidate: string, verb: Verb): boolean {
  const before = text.slice(0, at)
  if (verb.base) {
    if (verb.ja === 'なる') {
      if (FIXED_NARU.test(before)) return false
      // 寒くなった : « devenir » suit très souvent un adjectif en く.
      if (before.endsWith('く')) return true
    }
    // を行った se lit aussi おこなった (行う) : dans le doute, rien.
    if (verb.ja === '行く' && before.endsWith('を') && candidate.startsWith('行っ')) return false
    // 駅に行った : après に, c'est un nouveau mot (気に入る, plus long, l'emporte de lui-même).
    if (before.endsWith('に')) return true
  }
  return /^\p{Script=Han}/u.test(candidate) ? ADVERB.test(before) || !COMPOUND.test(before) : KANA_BOUNDARY.test(before)
}

/** La suite du texte ne transforme pas la forme en une autre (ている, たくない, 読めます…). */
function endsForm(form: FormId, text: string, end: number): boolean {
  const after = text.slice(end)
  if (form === 'te') return !/^[いるあ]/.test(after)
  if (form === 'ta') return !/^(く|かっ|けれ)/.test(after)
  if (form === 'imperative' || form === 'prohibitive') return PHRASE_END.test(after)
  return true
}

/** Partie du texte corrigé qui diffère de ce qui avait été écrit : [début, fin]. */
export function changedRange(original: string, corrected: string): [number, number] {
  const shortest = Math.min(original.length, corrected.length)
  let head = 0
  while (head < shortest && original[head] === corrected[head]) head++
  let tail = 0
  while (tail < shortest - head && original[original.length - 1 - tail] === corrected[corrected.length - 1 - tail]) tail++
  return [head, corrected.length - tail]
}

interface Match {
  verb: Verb
  form: FormId
  start: number
  end: number
  written: boolean
}

interface Candidate {
  verb: Verb
  form: FormId
  text: string
  /** Trouvée telle qu'on l'écrit d'habitude, et pas seulement par sa lecture. */
  written: boolean
}

/** Toutes les formes connues, rangées par première lettre : on ne cherche que celles qui peuvent se trouver là. */
type Candidates = Map<string, Candidate[]>

function candidatesOf(verbs: Verb[]): Candidates {
  const out: Candidates = new Map()
  for (const verb of verbs) {
    // L'ordre des formes compte : 食べられる est noté « potentiel » plutôt que « passif ».
    for (const { id } of FORMS) {
      const c = conjugate(verb, id)
      if (!c) continue
      for (const text of new Set([c.ja, c.reading, ...c.alternatives])) {
        // Un verbe de base en kanji ne se reconnaît qu'écrit en kanji : en kana, trop d'homonymes (あった, きた…).
        if (verb.base && HAS_KANJI.test(verb.ja) && !HAS_KANJI.test(text)) continue
        const found = { verb, form: id, text, written: text === c.ja || HAS_KANJI.test(text) }
        const same = out.get(text[0])
        if (same) same.push(found)
        else out.set(text[0], [found])
      }
    }
  }
  return out
}

/** Les formes de verbes connus que cette correction a rétablies. */
function matchesIn(original: string, corrected: string, candidates: Candidates): Match[] {
  const [from, to] = changedRange(original, corrected)
  const found: Match[] = []
  for (const { verb, form, text, written } of [...new Set(corrected)].flatMap((c) => candidates.get(c) ?? [])) {
    // Une forme déjà écrite telle quelle n'était pas la faute.
    if (original.includes(text)) continue
    for (let start = corrected.indexOf(text); start >= 0; start = corrected.indexOf(text, start + 1)) {
      const end = start + text.length
      if (start > to || end < from) continue
      if (!startsWord(corrected, start, text, verb) || !endsForm(form, corrected, end)) continue
      found.push({ verb, form, start, end, written })
    }
  }
  // La forme la plus longue l'emporte (食べないで plutôt que 食べない).
  found.sort((a, b) => b.end - b.start - (a.end - a.start))
  const taken: [number, number][] = []
  const kept: Match[] = []
  for (const m of found) {
    if (taken.some(([start, end]) => m.start < end && start < m.end)) continue
    taken.push([m.start, m.end])
    const choice = choose(found.filter((r) => r.start === m.start && r.end === m.end))
    if (choice) kept.push(choice)
  }
  return kept
}

/**
 * Plusieurs verbes pour le même passage. Entre verbes du deck, le premier l'emporte. Dès qu'un verbe de base
 * est en jeu, l'écriture passe avant la lecture, et s'il reste deux verbes possibles, on n'en choisit aucun.
 */
function choose(rivals: Match[]): Match | null {
  if (!rivals.some((r) => r.verb.base)) return rivals[0]
  const written = rivals.filter((r) => r.written)
  const pool = written.length > 0 ? written : rivals
  return new Set(pool.map((r) => r.verb.ja)).size > 1 ? null : pool[0]
}

/** Une faute par carte (la plus récente), de la plus récente à la plus ancienne. */
export function journalFaults(entries: Entry[], verbs: Verb[]): JournalFault[] {
  const candidates = candidatesOf(verbs)
  const byCard = new Map<string, JournalFault>()
  for (const entry of entries) {
    const correction = entry.correction
    if (!correction) continue
    for (const error of correction.errors ?? []) {
      if (error.kind !== 'conjugaison' || !error.original || !error.corrected) continue
      for (const m of matchesIn(error.original, plainText(error.corrected), candidates)) {
        const key = cardKey(m.verb, m.form)
        const known = byCard.get(key)
        if (known && known.at >= correction.createdAt) continue
        byCard.set(key, { verb: m.verb, form: m.form, entryId: entry.id, original: error.original, at: correction.createdAt })
      }
    }
  }
  return [...byCard.values()].sort((a, b) => b.at - a.at)
}
