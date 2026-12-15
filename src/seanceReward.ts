/*
  La récompense de fin de séance (S7.8) et le suivi des jours (S7.9). Tout est local.
  Un jour de séance terminée = un autocollant ; une entrée terminée (S7.10) = un autre. Ils ne se perdent jamais. Aucune série, aucun jour « manqué ».
*/

import type { Win } from './seance'

/* Les autocollants à découvrir, mois par mois (S7.12). La tasse n'en fait pas partie : elle reste le jour de repos. */
const DECEMBER = [
  'mikan', 'chat', 'neige', 'moufle', 'tsubaki', 'mochi', 'bonnet', 'lune',
  // S7.11 : 16 dessins d'hiver de plus.
  'kotatsu', 'taiyaki', 'yakiimo', 'nabe', 'daruma', 'sapin', 'etoile', 'cadeau', 'cloche', 'flocon', 'pingouin', 'shiba', 'lapin', 'echarpe', 'bougie', 'theiere',
] as const
const JANUARY = [
  'kadomatsu', 'hinode', 'fuji', 'taka', 'nasu', 'tsuru', 'kame', 'koma', 'tako', 'hagoita', 'kendama', 'maneki', 'ema', 'omamori', 'torii', 'koban', 'ozoni', 'osechi', 'ume', 'take', 'nengajo', 'fude', 'hitsuji', 'eventail',
] as const
const FEBRUARY = [
  'mame', 'oni', 'masu', 'ehomaki', 'iwashi', 'umeeda', 'uguisu', 'chocolat', 'coeur', 'lettre', 'kamakura', 'saru', 'yuzu', 'tsurara', 'yutanpo', 'ichigo', 'daikon', 'kitsune', 'inari', 'wagasa', 'fukinoto', 'shimaenaga', 'chawan', 'me',
] as const

/** Tous les autocollants, tous mois réunis : ceux déjà gagnés restent toujours reconnus. */
export const STICKERS = [...DECEMBER, ...JANUARY, ...FEBRUARY] as const
export type StickerId = (typeof STICKERS)[number]

/** Les dessins d'un mois ; sans dessins à lui, un mois garde les derniers parus (comme pour le thème). */
export function stickerSet(day: string): readonly StickerId[] {
  const month = Number(day.slice(5, 7))
  if (month === 12) return DECEMBER
  return month === 1 ? JANUARY : FEBRUARY
}

export const STICKER_FR: Record<StickerId, string> = {
  mikan: 'Mandarine',
  chat: 'Chat',
  neige: 'Bonhomme de neige',
  moufle: 'Moufle',
  tsubaki: 'Camélia',
  mochi: 'Mochi',
  bonnet: 'Bonnet',
  lune: 'Lune',
  kotatsu: 'Kotatsu',
  taiyaki: 'Taiyaki',
  yakiimo: 'Patate douce grillée',
  nabe: 'Marmite',
  daruma: 'Daruma',
  sapin: 'Sapin',
  etoile: 'Étoile',
  cadeau: 'Cadeau',
  cloche: 'Cloche',
  flocon: 'Flocon',
  pingouin: 'Pingouin',
  shiba: 'Shiba',
  lapin: 'Lapin de neige',
  echarpe: 'Écharpe',
  bougie: 'Bougie',
  theiere: 'Théière',
  kadomatsu: 'Kadomatsu',
  hinode: 'Premier soleil',
  fuji: 'Mont Fuji',
  taka: 'Faucon',
  nasu: 'Aubergine',
  tsuru: 'Grue du Japon',
  kame: 'Tortue',
  koma: 'Toupie',
  tako: 'Cerf-volant',
  hagoita: 'Raquette hagoita',
  kendama: 'Kendama',
  maneki: 'Chat porte-bonheur',
  ema: 'Plaquette ema',
  omamori: 'Amulette',
  torii: 'Torii',
  koban: 'Pièce koban',
  ozoni: 'Soupe ozoni',
  osechi: 'Boîte osechi',
  ume: 'Fleur de prunier',
  take: 'Bambou',
  nengajo: 'Carte de vœux',
  fude: 'Pinceau',
  hitsuji: 'Mouton (année 2027)',
  eventail: 'Éventail',
  mame: 'Haricots de Setsubun',
  oni: 'Masque d’oni',
  masu: 'Masu de haricots',
  ehomaki: 'Ehomaki',
  iwashi: 'Sardine',
  umeeda: 'Branche de prunier',
  uguisu: 'Rossignol du Japon',
  chocolat: 'Chocolat',
  coeur: 'Cœur',
  lettre: 'Lettre d’amour',
  kamakura: 'Kamakura',
  saru: 'Macaque au bain',
  yuzu: 'Yuzu',
  tsurara: 'Glaçons',
  yutanpo: 'Bouillotte',
  ichigo: 'Fraise',
  daikon: 'Daikon',
  kitsune: 'Renard',
  inari: 'Inari-zushi',
  wagasa: 'Ombrelle wagasa',
  fukinoto: 'Bourgeon de fukinoto',
  shimaenaga: 'Shimaenaga',
  chawan: 'Bol de matcha',
  me: 'Première pousse',
}

/** Jour (AAAA-MM-JJ) → autocollant gagné ce jour-là. */
export type SeanceLog = Record<string, StickerId>

const DAY_ID = /^\d{4}-\d{2}-\d{2}$/
const known = new Set<string>(STICKERS)

export function normalizeLog(raw: unknown): SeanceLog {
  const out: SeanceLog = {}
  if (!raw || typeof raw !== 'object') return out
  for (const [day, sticker] of Object.entries(raw)) {
    if (DAY_ID.test(day) && typeof sticker === 'string' && known.has(sticker)) out[day] = sticker as StickerId
  }
  return out
}

/** Import d'une sauvegarde : tous les jours des deux côtés ; ce qui est déjà sur le téléphone ne change pas. */
export function mergeLog(mine: SeanceLog, theirs: SeanceLog): SeanceLog {
  return { ...theirs, ...mine }
}

/** Les autocollants du mois de `today`, dans l'ordre des jours. */
export function monthStickers(log: SeanceLog, today: string): { day: string; sticker: StickerId }[] {
  const month = today.slice(0, 7)
  return Object.keys(log)
    .filter((day) => day.startsWith(month))
    .sort()
    .map((day) => ({ day, sticker: log[day] }))
}

/** Un autocollant surprise, de préférence pas encore sur la planche du mois (entrées et séances). */
function pickSticker(logs: SeanceLog[], day: string, rand: () => number): StickerId {
  const set = stickerSet(day)
  const times = new Map<StickerId, number>(set.map((s) => [s, 0]))
  for (const log of logs)
    for (const x of monthStickers(log, day)) {
      const n = times.get(x.sticker)
      if (n !== undefined) times.set(x.sticker, n + 1)
    }
  const least = Math.min(...times.values())
  const pool = set.filter((s) => times.get(s) === least)
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))]
}

/** La séance du jour est faite : un autocollant, un seul par jour. `entries` = ceux gagnés avec les entrées. */
export function addSeanceDay(log: SeanceLog, day: string, rand: () => number = Math.random, entries: SeanceLog = {}): { log: SeanceLog; sticker: StickerId; isNew: boolean } {
  const had = log[day]
  if (had) return { log, sticker: had, isNew: false }
  const sticker = pickSticker([log, entries], day, rand)
  return { log: { ...log, [day]: sticker }, sticker, isNew: true }
}

/**
 * « Corriger » termine l'entrée (S7.10) : un autocollant pour ce jour-là.
 * `null` s'il est déjà gagné, ou si l'entrée avait déjà sa correction (rien après coup).
 */
export function addEntryDay(log: SeanceLog, seances: SeanceLog, day: string, corrected: boolean, rand: () => number = Math.random): { log: SeanceLog; sticker: StickerId } | null {
  if (corrected || log[day]) return null
  const sticker = pickSticker([log, seances], day, rand)
  return { log: { ...log, [day]: sticker }, sticker }
}

export interface BoardItem {
  key: string
  sticker: StickerId
}

/** La planche du mois de `today` : jour par jour, l'entrée puis la séance. */
export function monthBoard(seances: SeanceLog, entries: SeanceLog, today: string): BoardItem[] {
  return [
    ...monthStickers(entries, today).map((x) => ({ key: `${x.day} entrée`, sticker: x.sticker })),
    ...monthStickers(seances, today).map((x) => ({ key: `${x.day} séance`, sticker: x.sticker })),
  ].sort((a, b) => a.key.localeCompare(b.key, 'fr'))
}

/** Trois réussites au plus : d'abord ce qui avait été raté avant. */
export function topWins(wins: Win[]): Win[] {
  return [...wins.filter((x) => x.again), ...wins.filter((x) => !x.again)].slice(0, 3)
}

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

/** « de décembre », « d'avril » : pour « Ta planche … ». */
export function monthOf(day: string): string {
  const name = MONTHS[Number(day.slice(5, 7)) - 1]
  return /^[aeiouyéû]|^août/.test(name) ? `d’${name}` : `de ${name}`
}
