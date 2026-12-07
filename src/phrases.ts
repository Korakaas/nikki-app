import { plainText } from './furigana'

/** Une expression gardée depuis « Comment dit-on… ? » (S4.4). */
export interface SavedPhrase {
  /** Japonais avec le balisage de furigana {漢字|かんじ}. */
  ja: string
  reading: string
  level: string
  /** La phrase française qui avait été demandée. */
  fr: string
  savedAt: number
}

/** Deux expressions sont la même si leur japonais, sans les furigana, est identique. */
export function phraseKey(ja: string): string {
  return plainText(ja).trim()
}

const newestFirst = (list: SavedPhrase[]) => [...list].sort((a, b) => b.savedAt - a.savedAt)

/** Garde l'expression, ou l'enlève si elle était déjà gardée. */
export function togglePhrase(list: SavedPhrase[], phrase: SavedPhrase): SavedPhrase[] {
  const key = phraseKey(phrase.ja)
  const rest = list.filter((p) => phraseKey(p.ja) !== key)
  return rest.length < list.length ? rest : [phrase, ...list]
}

/** Minuscules, sans accents, apostrophe droite : on tape vite sur un téléphone. */
function loose(text: string): string {
  return text
    .toLowerCase()
    .replace(/’/g, "'")
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // accents latins seulement : les dakuten (U+3099) restent
    .normalize('NFC')
}

/** Cherche dans le français, le japonais et la lecture. */
export function searchPhrases(list: SavedPhrase[], query: string): SavedPhrase[] {
  const q = loose(query.trim())
  if (!q) return list
  return list.filter((p) => [p.fr, phraseKey(p.ja), p.reading].some((field) => loose(field).includes(q)))
}

/** Relit ce qui vient de la base ou d'un fichier : seul ce qui a du japonais est gardé. */
export function normalizePhrases(raw: unknown): SavedPhrase[] {
  if (!Array.isArray(raw)) return []
  const text = (v: unknown) => (typeof v === 'string' ? v : '')
  return raw.flatMap((item) => {
    const o = (item ?? {}) as Record<string, unknown>
    const ja = text(o.ja)
    if (!ja.trim()) return []
    const savedAt = typeof o.savedAt === 'number' ? o.savedAt : 0
    return [{ ja, fr: text(o.fr), reading: text(o.reading), level: text(o.level), savedAt }]
  })
}

/** Import d'une sauvegarde : l'union des deux listes, la plus récente de chaque expression. */
export function mergePhrases(mine: SavedPhrase[], theirs: SavedPhrase[]): SavedPhrase[] {
  const byKey = new Map<string, SavedPhrase>()
  for (const p of newestFirst([...mine, ...theirs])) {
    if (!byKey.has(phraseKey(p.ja))) byKey.set(phraseKey(p.ja), p)
  }
  return [...byKey.values()]
}
