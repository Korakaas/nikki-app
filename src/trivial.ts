import { plainText } from './furigana'
import type { Correction, CorrectionItem, Entry } from './types'

/*
  Ce qu'on ne corrige pas : la ponctuation, les largeurs de caractères, les espaces
  et les lettres tapées par erreur au milieu d'un mot. Ces filtres complètent la consigne
  donnée à Claude (api.ts) : même si le modèle en signale une, elle est écartée ici,
  y compris dans les corrections déjà enregistrées.
*/

const PUNCTUATION = /[\s　。、，．,.!?！？「」『』（）()［］\[\]【】・･－\-—–"'“”‘’:：;；]/g

function norm(s: string): string {
  return s
    .normalize('NFKC')
    // « 3ー4 », « 3〜4 », « 3~4 » : même signe d'intervalle entre deux nombres.
    .replace(/(\d)[ー〜~-](?=\d)/g, '$1~')
    .replace(PUNCTUATION, '')
}

/** Vrai quand la « correction » ne change que de la ponctuation, des espaces, la largeur des caractères ou des lettres parasites. */
export function isTrivialFix(item: Pick<CorrectionItem, 'original' | 'corrected'>): boolean {
  const before = norm(item.original)
  const after = norm(plainText(item.corrected))
  if (before === after) return true
  // « k今日 » → « 今日 » : une lettre latine tapée par erreur.
  return before.replace(/[A-Za-z0-9]/g, '') === after && /[A-Za-z]/.test(item.original)
}

/** Kanji d'un seul son que le clavier japonais sort à la place du kana. */
const KANA_FOR_KANJI: Record<string, string> = {
  手: 'て', 出: 'で', 田: 'た', 他: 'た', 気: 'き', 木: 'き', 二: 'に', 荷: 'に',
  戸: 'と', 名: 'な', 野: 'の', 歯: 'は', 葉: 'は', 目: 'め', 蚊: 'か',
}

/**
 * Erreur de conversion du clavier (S3.7) : la seule différence est un kanji sorti à la place de son kana,
 * collé à du hiragana (« 涼しく手 » → « 涼しくて »). Appliqué seulement aux nouvelles corrections :
 * les corrections déjà enregistrées ne changent pas.
 */
export function isKeyboardConversion(item: Pick<CorrectionItem, 'original' | 'corrected'>): boolean {
  const before = [...norm(item.original)]
  const after = [...norm(plainText(item.corrected))]
  if (before.length !== after.length) return false
  const diffs = before.flatMap((ch, i) => (ch === after[i] ? [] : [i]))
  if (diffs.length !== 1) return false
  const i = diffs[0]
  if (KANA_FOR_KANJI[before[i]] !== after[i]) return false
  return before.length === 1 || (i > 0 && /\p{Script=Hiragana}/u.test(before[i - 1]))
}

/**
 * Deux éléments qui se recouvrent : si le passage fautif d'un élément en contient un autre
 * (et fait plus du double), on garde le plus précis et on écarte la phrase recopiée en entier.
 */
export function dropOverlaps<T extends Pick<CorrectionItem, 'original'>>(items: T[]): T[] {
  return items.filter(
    (a) =>
      !items.some(
        (b) =>
          b !== a &&
          b.original.length >= 2 &&
          a.original.includes(b.original) &&
          a.original.length > b.original.length * 2,
      ),
  )
}

export function cleanCorrection(c: Correction): Correction {
  const errors = dropOverlaps(c.errors.filter((e) => !isTrivialFix(e)))
  return errors.length === c.errors.length ? c : { ...c, errors }
}

export function cleanEntry(e: Entry): Entry {
  if (!e.correction) return e
  const correction = cleanCorrection(e.correction)
  return correction === e.correction ? e : { ...e, correction }
}
