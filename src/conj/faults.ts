/**
 * Cartes tirées de tes entrées (S9.2) : quand une correction de conjugaison porte sur un verbe de ton deck,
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

function startsWord(text: string, at: number, candidate: string): boolean {
  const before = text.slice(0, at)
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
function changedRange(original: string, corrected: string): [number, number] {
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
}

interface Candidate {
  verb: Verb
  form: FormId
  text: string
}

/** Toutes les formes du deck, rangées par première lettre : on ne cherche que celles qui peuvent se trouver là. */
type Candidates = Map<string, Candidate[]>

function candidatesOf(verbs: Verb[]): Candidates {
  const out: Candidates = new Map()
  for (const verb of verbs) {
    // L'ordre des formes compte : 食べられる est noté « potentiel » plutôt que « passif ».
    for (const { id } of FORMS) {
      const c = conjugate(verb, id)
      if (!c) continue
      for (const text of new Set([c.ja, c.reading, ...c.alternatives])) {
        const same = out.get(text[0])
        if (same) same.push({ verb, form: id, text })
        else out.set(text[0], [{ verb, form: id, text }])
      }
    }
  }
  return out
}

/** Les formes de verbes du deck que cette correction a rétablies. */
function matchesIn(original: string, corrected: string, candidates: Candidates): Match[] {
  const [from, to] = changedRange(original, corrected)
  const found: Match[] = []
  for (const { verb, form, text } of [...new Set(corrected)].flatMap((c) => candidates.get(c) ?? [])) {
    // Une forme déjà écrite telle quelle n'était pas la faute.
    if (original.includes(text)) continue
    for (let start = corrected.indexOf(text); start >= 0; start = corrected.indexOf(text, start + 1)) {
      const end = start + text.length
      if (start > to || end < from) continue
      if (!startsWord(corrected, start, text) || !endsForm(form, corrected, end)) continue
      found.push({ verb, form, start, end })
    }
  }
  // La forme la plus longue l'emporte (食べないで plutôt que 食べない).
  found.sort((a, b) => b.end - b.start - (a.end - a.start))
  const kept: Match[] = []
  for (const m of found) if (!kept.some((k) => m.start < k.end && k.start < m.end)) kept.push(m)
  return kept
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
