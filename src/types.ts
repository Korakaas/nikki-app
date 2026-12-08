import type { FormatId } from './formats'

export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1'
export type Level = JlptLevel

/**
 * Seuil d'affichage des furigana : on affiche la lecture des mots
 * de ce niveau ou plus difficiles.
 *  - 'all'  : tous les mots avec kanji
 *  - 'N3'   : N3, N2, N1
 *  - 'N2'   : N2, N1
 *  - 'N1'   : N1 uniquement
 *  - 'none' : jamais
 */
export type FuriganaFrom = 'all' | 'N3' | 'N2' | 'N1' | 'none'

export type Theme = 'auto' | 'light' | 'dark'

/** Palette des pastilles (S18.10) : Matcha et sakura (défaut), Fruits ou Canard. */
export type Palette = 'matcha' | 'fruits' | 'canard'
export const PALETTES: Palette[] = ['matcha', 'fruits', 'canard']

/** Palette valable, même si la valeur lue (ancienne sauvegarde, réglage absent) est inconnue. */
export function paletteOf(settings: { palette?: string }): Palette {
  return PALETTES.includes(settings.palette as Palette) ? (settings.palette as Palette) : 'matcha'
}

/** Les trois positions du curseur de difficulté (S5.3). */
export type Difficulty = 'n3' | 'mixed' | 'n2'

export const DIFFICULTIES: Difficulty[] = ['n3', 'mixed', 'n2']

export interface Settings {
  /** Clé API Claude, stockée uniquement sur ce téléphone. */
  apiKey: string
  /** Identifiant du modèle utilisé pour la correction et le bilan. */
  model: string
  /** Modèle plus léger (et bien moins cher) pour les petites tâches : le défi de traduction du thème. */
  lightModel: string
  /** Ancien réglage « Niveau visé » (avant S5.3). Gardé pour lire les anciennes sauvegardes : voir difficultyOf. */
  targetLevel: 'N4' | 'N3' | 'N2'
  /** Curseur de difficulté (S5.3) : N3, mixte (par défaut) ou N2. Absent = déduit de l'ancien niveau visé. */
  difficulty?: Difficulty
  furiganaFrom: FuriganaFrom
  /** Apparence : suit le téléphone, ou clair / sombre imposé. */
  theme: Theme
  /** Couleurs choisies : le thème de saison (S14) ou une palette de pastilles (S18.10). Facultatif. */
  palette?: Palette | 'saison'
  /** Mois (« AAAA-MM ») où une palette a été choisie à la main : sans lui, le thème de saison s'applique. */
  paletteMonth?: string
  /** Plafond de dépense mensuel en dollars : sert à la barre et au message doux à 80 %. Rien n'est jamais bloqué. */
  monthlyCap: number
  /** Correction complète (par défaut) ou courte : la faute, sa correction et une phrase d'explication. */
  correctionMode: 'full' | 'short'
  /** Nombre d'échanges au plus par correction (S10.2) : de 1 à 5. */
  threadLimit: number
  /** Ordre des parties de la correction (S1.2) ; absent = erreurs d'abord. */
  fixOrder?: FixOrder
  /** Niveaux estimés sous l'encouragement (S2.6) ; absent = affichés. */
  showLevels?: boolean
}

/** Les niveaux sont affichés sauf si Kora les a masqués (une ancienne sauvegarde les affiche). */
export function showLevelsOf(settings: { showLevels?: boolean } | undefined): boolean {
  return settings?.showLevels !== false
}

export type FixOrder = 'errors' | 'natural' | 'grammar'

export const FIX_ORDER_LABEL: Record<FixOrder, string> = {
  errors: "Erreurs d'abord",
  natural: "Version plus naturelle d'abord",
  grammar: "Grammaire d'abord",
}

/** Ordre en vigueur : une ancienne sauvegarde (ou une valeur inconnue) garde l'ordre d'origine, erreurs d'abord. */
export function fixOrderOf(settings: { fixOrder?: string } | undefined): FixOrder {
  const o = settings?.fixOrder
  return o === 'natural' || o === 'grammar' ? o : 'errors'
}

export const DEFAULT_SETTINGS: Settings = {
  apiKey: '',
  model: 'claude-sonnet-5-5',
  lightModel: 'claude-haiku-5-5',
  targetLevel: 'N3',
  difficulty: 'mixed',
  furiganaFrom: 'N2',
  theme: 'light',
  palette: 'saison',
  monthlyCap: 2.5,
  correctionMode: 'full',
  threadLimit: 3,
}

/**
 * Difficulté en vigueur. Une ancienne sauvegarde n'a que « Niveau visé » :
 * N2 devient N2, N4 devient N3, et N3 (la valeur par défaut d'avant) devient mixte.
 */
export function difficultyOf(settings: { difficulty?: Difficulty; targetLevel?: string }): Difficulty {
  const d = settings.difficulty
  if (d === 'n3' || d === 'mixed' || d === 'n2') return d
  if (settings.targetLevel === 'N2') return 'n2'
  if (settings.targetLevel === 'N4') return 'n3'
  return 'mixed'
}

/** Le niveau JLPT le plus proche d'une difficulté, pour les champs qui n'acceptent que N4, N3 ou N2. */
export function levelOfDifficulty(d: Difficulty): 'N3' | 'N2' {
  return d === 'n2' ? 'N2' : 'N3'
}

export const THREAD_LIMIT_MIN = 1
export const THREAD_LIMIT_MAX = 5

/** Plafond d'échanges valable, même si la valeur lue (ancienne sauvegarde, réglage) est absente ou hors limites. */
export function threadLimitOf(settings: { threadLimit?: number }): number {
  const n = Math.round(Number(settings.threadLimit))
  if (!Number.isFinite(n)) return DEFAULT_SETTINGS.threadLimit
  return Math.min(THREAD_LIMIT_MAX, Math.max(THREAD_LIMIT_MIN, n))
}

export type ErrorKind =
  | 'particule'
  | 'conjugaison'
  | 'vocabulaire'
  | 'grammaire'
  | 'registre'
  | 'orthographe'
  | 'naturel'

export const ERROR_KINDS: ErrorKind[] = [
  'particule',
  'conjugaison',
  'vocabulaire',
  'grammaire',
  'registre',
  'orthographe',
  'naturel',
]

/**
 * Les textes japonais d'une correction contiennent un balisage de furigana :
 * {漢字|かんじ|N4} = kanji, lecture, niveau JLPT du mot. Voir furigana.tsx.
 */
export interface CorrectionItem {
  kind: ErrorKind
  /** Passage fautif, recopié tel que l'apprenant l'a écrit (texte brut). */
  original: string
  corrected: string
  /** Pourquoi c'est faux (en français pour les nouvelles corrections, en japonais pour les anciennes). */
  explanation: string
  /** Dans quel contexte le mot ou la forme est impossible (absent des anciennes corrections, ou sans objet). */
  context?: string
  /** Dans quel autre cas on pourrait l'employer (absent des anciennes corrections, ou sans objet). */
  otherUse?: string
}

export interface GrammarGood {
  point: string
  note: string
}

export interface GrammarReview {
  point: string
  note: string
  example: string
}

export const JLPT_LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1']

/** Niveau estimé d'un texte tel qu'il a été écrit (S2.6) : un repère, pas un score. */
export interface TextLevels {
  grammar: JlptLevel
  vocabulary: JlptLevel
  natural: JlptLevel
}

export interface Correction {
  /** Texte corrigé : sert à repérer une correction devenue périmée. */
  sourceText: string
  /** Ancien commentaire en japonais (corrections d'avant le sprint 2). */
  summary: string
  /** Encouragement en français qui cite une phrase réelle de l'entrée (corrections récentes). */
  praise?: string
  natural: string
  errors: CorrectionItem[]
  grammarGood: GrammarGood[]
  grammarReview: GrammarReview[]
  /** Une phrase de plus à ajouter à l'entrée (facultatif, absent des anciennes corrections). */
  bonus?: BonusSentence
  /** Absent : pas d'estimation (ancienne correction). null : texte trop court pour juger. */
  levels?: TextLevels | null
  model: string
  createdAt: number
  /** Questions posées sur cette correction et réponses (S10) : rangées avec elle, dans la sauvegarde. */
  thread?: ThreadTurn[]
}

/** Un échange du fil : ta question et la réponse. */
export interface ThreadTurn {
  q: string
  /** Réponse en français. */
  a: string
  /** Exemples japonais (balisage de furigana) avec leur sens. */
  examples: { ja: string; fr: string }[]
  /** La faute concernée, « avant → après » (facultatif : question sur toute la correction). */
  about?: string
  at: number
}

/** Idée du jour proposée à l'apprenant(e) : sujet, point de grammaire, mots. */
export interface DailyPrompt {
  /** 0 pour la première idée du jour, +1 à chaque « Autre idée ». */
  variant: number
  topic: { ja: string; fr: string }
  grammar: {
    pattern: string
    fr: string
    level: 'N4' | 'N3' | 'N2'
    example: string
    exampleFr: string
    /** Point tiré de ton deck Anki plutôt que de la liste intégrée. */
    fromAnki?: boolean
    /** Point à viser choisi par le bilan de la semaine. */
    fromReview?: boolean
  }
  /** `reading` est vide quand le mot n'a pas de kanji. */
  words: { ja: string; reading: string; fr: string }[]
  /** Phrase d'exemple sur le sujet, avec le point de grammaire et des mots du jour (écrite par Claude). */
  link?: PromptLink
  /** « Juste le thème » : ce jour-là, la grammaire et les mots sont masqués et ne comptent pas dans les stats. */
  themeOnly?: boolean
  /** Points de grammaire déjà proposés aujourd'hui avant un « Changer » : on ne les reprend pas aussitôt. */
  prevGrammar?: string[]
  /** Mots déjà proposés aujourd'hui avant un « Changer » : on ne les reprend pas aussitôt. */
  prevWords?: string[]
}

export interface PromptLink {
  /** Anciennes idées seulement (avant le Sprint 5) : phrase d'exemple, plus affichée ni demandée. */
  ja?: string
  fr?: string
  tip?: string
  /** Défi : une phrase en français à traduire en japonais avec le point de grammaire. */
  challenge?: string
  /** Pont : une à deux phrases courtes qui montrent comment placer le point ou le mot dans le thème (S5.2). */
  bridge?: string
  /** Faux quand Claude n'a trouvé aucun lien naturel entre le thème et le point / les mots. */
  fits?: boolean
}

/** Une phrase en plus que Claude propose d'ajouter à l'entrée, après la correction. */
export interface BonusSentence {
  ja: string
  fr: string
  /** Le point de grammaire ou le mot qu'elle fait travailler, en français. */
  why: string
}

/** Photo collée dans une entrée, réduite et stockée en JPEG (data URL). */
export interface EntryPhoto {
  id: string
  src: string
}

/** Autocollant posé sur la page (voir components/stickers.tsx). */
export interface EntrySticker {
  id: string
  kind: string
}

/** Tampon de professeur posé sur une entrée (S18.19). */
export type StampKind = 'ganbari' | 'yoku' | 'hanamaru'

export interface Entry {
  /** Date locale au format YYYY-MM-DD : une seule entrée par jour. */
  id: string
  text: string
  createdAt: number
  updatedAt: number
  correction?: Correction | null
  /** Idée du jour choisie pour cette entrée (absente si aucune). */
  prompt?: DailyPrompt | null
  photos?: EntryPhoto[]
  stickers?: EntrySticker[]
  /** Correction demandée sans réseau : elle part à la prochaine ouverture connectée. */
  pendingCorrection?: boolean
  /** Dernier échec de correction, à afficher sous le texte. */
  correctionError?: string
  /** Plus beau tampon gagné par cette entrée : il ne baisse jamais (S18.19). Absent = pas encore. */
  stamp?: StampKind
  /** Format d'écriture du jour de l'entrée (S5.4b). Absent sur les anciennes entrées = journal libre. */
  format?: FormatId
  /** Texte du format avec lequel l'entrée a été écrite (S7.7). Absent = journal libre ou entrée plus ancienne. */
  situationId?: string
}

/** Notes importées depuis Anki (export texte), utilisées pour enrichir les idées du jour. */
export interface AnkiGrammar {
  deck: string
  pattern: string
  fr: string
  level: 'N4' | 'N3' | 'N2'
  example: string
  exampleFr: string
}

export interface AnkiWord {
  deck: string
  ja: string
  reading: string
  fr: string
}

export interface AnkiDeckInfo {
  name: string
  kind: 'grammar' | 'vocab'
  count: number
  /** Décoché : les notes restent importées mais ne sont plus proposées. */
  enabled: boolean
}

export interface AnkiLibrary {
  importedAt: number
  decks: AnkiDeckInfo[]
  grammar: AnkiGrammar[]
  words: AnkiWord[]
}

/** Bilan de la semaine rédigé par Claude. Les textes japonais sont balisés en furigana. */
export interface WeeklyReview {
  createdAt: number
  /** Période couverte (YYYY-MM-DD, bornes comprises). */
  from: string
  to: string
  /** Nombre d'entrées lues. */
  entryCount: number
  model: string
  /** Bilan général, en français. */
  summary: string
  /** Erreurs qui reviennent. */
  recurring: { point: string; explanation: string; wrong: string; right: string }[]
  /** Ce qui progresse. */
  progress: string[]
  /** Point de grammaire à viser la semaine suivante. */
  focus: {
    pattern: string
    fr: string
    level: 'N4' | 'N3' | 'N2'
    why: string
    example: string
    exampleFr: string
  }
}
