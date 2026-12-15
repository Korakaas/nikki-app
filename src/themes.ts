/**
 * Thèmes de saison (S14). Un thème ne change que des couleurs et un petit décor, jamais les textes.
 * Ajouter un mois : une entrée ci-dessous et un fichier src/seasons/<id>.css, importé dans main.tsx.
 */
export type SeasonId = 'shogatsu' | 'setsubun' | 'kotatsu'

export interface Season {
  id: SeasonId
  /** Mois de l'année auquel le thème appartient (1 à 12). */
  month: number
  label: string
  /** Couleur du papier, reprise par la barre du navigateur. */
  paper: { light: string; dark: string }
}

/** Dans l'ordre des mois. */
export const SEASONS: Season[] = [
  { id: 'shogatsu', month: 1, label: 'Shōgatsu', paper: { light: '#f5f3ec', dark: '#1e231f' } },
  { id: 'setsubun', month: 2, label: 'Setsubun', paper: { light: '#f8efe9', dark: '#271f21' } },
  { id: 'kotatsu', month: 12, label: 'Kotatsu', paper: { light: '#f6ecdc', dark: '#29211b' } },
]

/** Thème de ce mois ; sans thème à lui, le mois garde le dernier paru (en remontant l'année). */
export function seasonFor(month: number): Season {
  return [...SEASONS].reverse().find((s) => s.month <= month) ?? SEASONS[SEASONS.length - 1]
}

/** Un mois qui a son propre thème a-t-il commencé après le mois `from`, jusqu'au mois `to` ? (« AAAA-MM ») */
function newThemeSince(from: string, to: string): boolean {
  let [year, month] = from.split('-').map(Number)
  for (let i = 0; i < 12; i++) {
    month = (month % 12) + 1
    if (month === 1) year++
    if (`${year}-${String(month).padStart(2, '0')}` > to) return false
    if (SEASONS.some((s) => s.month === month)) return true
  }
  return false
}

/**
 * Thème de saison à afficher le jour `today` (« AAAA-MM-JJ »), ou null si des couleurs choisies à la main
 * sont encore en vigueur : elles le restent jusqu'à l'arrivée du prochain thème du mois (S14.3).
 */
export function activeSeason(settings: { palette?: string; paletteMonth?: string }, today: string): Season | null {
  const { palette, paletteMonth } = settings
  const byHand = palette !== undefined && palette !== 'saison' && /^\d{4}-\d{2}$/.test(paletteMonth ?? '')
  if (byHand && !newThemeSince(paletteMonth as string, today.slice(0, 7))) return null
  return seasonFor(Number(today.slice(5, 7)))
}

/** Le thème propre à un mois (« AAAA-MM »), d'une année à l'autre ; null si ce mois n'en a pas (S14.6). */
export function seasonOfMonth(ym: string): Season | null {
  const month = Number(ym.slice(5, 7))
  return SEASONS.find((s) => s.month === month) ?? null
}

/**
 * Thème à poser sur un mois de l'Historique (S14.6) : celui de ce mois, selon sa date et non celle d'aujourd'hui.
 * Rien si le mois n'a pas de thème à lui, ou si des couleurs choisies à la main sont encore en vigueur.
 */
export function monthThemeFor(ym: string, settings: { palette?: string; paletteMonth?: string }, today: string): SeasonId | undefined {
  if (!activeSeason(settings, today)) return undefined
  return seasonOfMonth(ym)?.id
}
