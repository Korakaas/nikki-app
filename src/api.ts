import { plainText, shouldShowReading } from './furigana'
import { formatById, type FormatId } from './formats'
import { addUsage } from './db'
import { dropOverlaps, isKeyboardConversion, isTrivialFix } from './trivial'
import { squash } from './rewrite'
import {
  ERROR_KINDS,
  JLPT_LEVELS,
  type TextLevels,
  type Correction,
  type CorrectionItem,
  type ErrorKind,
  type GrammarGood,
  type GrammarReview,
  type DailyPrompt,
  type Difficulty,
  type Settings,
  difficultyOf,
} from './types'

export type FailureCode =
  | 'no-key'
  | 'auth'
  | 'rate'
  | 'network'
  | 'server'
  | 'format'
  | 'other'

/** Échec de correction avec un message déjà prêt à afficher. */
export class CorrectionFailure extends Error {
  readonly code: FailureCode
  constructor(code: FailureCode, message: string) {
    super(message)
    this.code = code
  }
}

const TOOL_NAME = 'submit_correction'

const TOOL = {
  name: TOOL_NAME,
  description:
    "Envoie la correction de l'entrée de journal. À appeler une seule fois, avec tous les champs.",
  input_schema: {
    type: 'object',
    properties: {
      praise: {
        type: 'string',
        description:
          "En français, 1 à 2 phrases : ce qui est réussi dans l'entrée. Cite une phrase ou une tournure réelle de l'apprenant(e), recopiée en japonais (kanji balisés). Ton chaleureux et sincère, jamais sévère, jamais comparé à un objectif, aucun compliment générique.",
      },
      natural: {
        type: 'string',
        description:
          "Le texte complet réécrit comme l'écrirait un Japonais, en gardant le sens et le ton de l'apprenant.",
      },
      errors: {
        type: 'array',
        description:
          'Les fautes et maladresses, les plus importantes d’abord. Vide si le texte est correct.',
        items: {
          type: 'object',
          properties: {
            kind: { type: 'string', enum: ERROR_KINDS },
            original: {
              type: 'string',
              description:
                "Le passage fautif, recopié exactement comme écrit par l'apprenant, sans balisage.",
            },
            corrected: { type: 'string', description: 'Le passage corrigé.' },
            explanation: {
              type: 'string',
              description:
                "Pourquoi c'est faux, en français, 1 à 2 phrases. Les mots japonais cités sont balisés de furigana.",
            },
            context: {
              type: 'string',
              description:
                "En français : dans quel contexte ce mot ou cette forme est impossible (ex. jamais avec un verbe d'état). À OMETTRE s'il n'y a rien de précis à dire.",
            },
            other_use: {
              type: 'string',
              description:
                "En français : dans quel autre cas on pourrait l'employer, avec un court exemple japonais balisé. À OMETTRE s'il n'y a rien de précis à dire.",
            },
          },
          required: ['kind', 'original', 'corrected', 'explanation'],
        },
      },
      grammar_good: {
        type: 'array',
        description:
          'Points de grammaire JLPT bien utilisés dans le texte (0 à 3).',
        items: {
          type: 'object',
          properties: {
            point: { type: 'string', description: 'Ex. 〜ので' },
            note: {
              type: 'string',
              description: 'Une courte remarque en japonais simple.',
            },
          },
          required: ['point', 'note'],
        },
      },
      grammar_review: {
        type: 'array',
        description:
          'Points de grammaire JLPT à retravailler d’après les fautes (0 à 2).',
        items: {
          type: 'object',
          properties: {
            point: { type: 'string' },
            note: {
              type: 'string',
              description: 'La règle en une ou deux phrases de japonais simple.',
            },
            example: {
              type: 'string',
              description: 'Une phrase d’exemple courte et correcte.',
            },
          },
          required: ['point', 'note', 'example'],
        },
      },
      levels: {
        type: 'object',
        description:
          "Niveaux estimés du texte TEL QUE l'apprenant(e) l'a écrit, pas de la version corrigée.",
        properties: {
          enough_text: {
            type: 'boolean',
            description:
              'false si le texte est trop court pour juger un niveau ; dans ce cas, ne donne aucun niveau.',
          },
          grammar: { type: 'string', enum: JLPT_LEVELS },
          vocabulary: { type: 'string', enum: JLPT_LEVELS },
          natural: { type: 'string', enum: JLPT_LEVELS },
        },
        required: ['enough_text'],
      },
    },
    required: ['praise', 'natural', 'errors', 'grammar_good', 'grammar_review', 'levels'],
  },
}

/** Outil de la correction courte : on retire ce qui coûte cher en réponse (contexte, autre emploi, points à revoir). */
function shortTool() {
  const items = TOOL.input_schema.properties.errors.items
  const { context: _c, other_use: _o, ...keep } = items.properties
  const { grammar_review: _r, ...properties } = TOOL.input_schema.properties
  return {
    ...TOOL,
    input_schema: {
      ...TOOL.input_schema,
      properties: {
        ...properties,
        errors: {
          ...properties.errors,
          items: {
            ...items,
            properties: {
              ...keep,
              explanation: {
                type: 'string',
                description:
                  "Pourquoi c'est faux, en français, UNE seule phrase courte. Les mots japonais cités sont balisés de furigana.",
              },
            },
          },
        },
      },
      required: ['praise', 'natural', 'errors', 'grammar_good', 'levels'],
    },
  }
}

const SHORT_MODE = `

MODE COURT (choisi par l'apprenant(e) pour lire moins et dépenser moins) : l'outil n'a pas les champs « context », « other_use », « grammar_review » : n'en produis aucun. Chaque « explanation » tient en UNE phrase courte. Garde « praise » (l'encouragement reste), « natural », les fautes (« original » et « corrected »), « grammar_good » et « levels ». Les règles d'honnêteté, de furigana et de fautes à ne pas signaler restent les mêmes.`

export function levelLine(difficulty: Difficulty): string {
  if (difficulty === 'n2')
    return "Niveau de l'apprenant(e) : JLPT N2 (a le N3 et prépare le N2). Écris tout le japonais de ta réponse à ce niveau : vocabulaire et grammaire N3–N2, phrases un peu plus longues et nuancées, sans tournures N1."
  if (difficulty === 'mixed')
    return "Niveau de l'apprenant(e) : JLPT N3 solide, qui s'ouvre au N2. Écris tout le japonais de ta réponse à ce niveau : vocabulaire et grammaire N3, avec quelques tournures N2 courantes quand elles sont naturelles, phrases de longueur moyenne."
  return "Niveau de l'apprenant(e) : JLPT N3 (prépare le N3 en partant du N4). Écris tout le japonais de ta réponse à ce niveau : vocabulaire et grammaire N4–N3, phrases courtes."
}

/** Le niveau en quelques mots, pour les textes envoyés à Claude. */
export function levelName(difficulty: Difficulty): string {
  return difficulty === 'n2' ? 'N2' : difficulty === 'mixed' ? 'N3 solide, ouvert au N2' : 'N3'
}

function systemPrompt(difficulty: Difficulty): string {
  return `Tu es un professeur de japonais qui corrige l'entrée de journal d'un(e) apprenant(e) francophone.

${levelLine(difficulty)} Les champs « natural », « corrected », « point », « note », « example » sont en japonais, sans français. Les champs « praise », « explanation », « context », « other_use » sont en français.

Principes de correction :
- Garde le sens, la voix et le registre de l'apprenant(e). Ne réécris pas ce qui est correct.
- Ne signale que de vraies fautes ou des tournures nettement moins naturelles (kind = "naturel", sans exagérer). Une phrase correcte et naturelle n'est PAS une erreur, même si une autre formulation est possible : の/は de thème ou de contraste, ordre des mots libre, お腹/腹, tournures courantes. Avant de signaler une particule, vérifie qu'elle est vraiment fausse ; en cas de doute, ne la signale pas.
- NE CORRIGE JAMAIS : la ponctuation (。、「」, points, virgules, tirets, ！？), les espaces, la largeur des caractères (全角/半角), ni les fautes de frappe évidentes (lettre latine tapée par erreur, caractère en double, kana ou lettre manquante ou échangée par un simple geste de clavier, mot que l'apprenant(e) connaît visiblement). Elle n'a pas à les voir : ne les mets pas dans « errors » et ne les mentionne pas dans « praise ». Signale une faute d'écriture seulement si elle montre une vraie lacune (mauvais kana ou kanji choisi, mot confondu, mauvaise lecture). Une lettre en trop ou en moins dans un mot simple (« 寒くいても »), un mot mal converti par le clavier (« 天気飯田 » pour « 天気がいいだ ») sont des fautes de frappe : ne les signale pas. De même un kanji sorti à la place d'un kana de même son (« 涼しく手 » pour « 涼しくて ») est une conversion du clavier. Dans le doute entre faute de frappe et lacune, ne la signale pas. UNE exception : un passé ou une forme en て mal formés (っ ou ん oublié ou en trop, « 眠た » pour « 眠った ») sont des fautes de conjugaison, pas des fautes de frappe : signale-les toujours.
- Choix du kind : « particule » seulement si une particule change ; ordre des mots, mot trop familier ou peu courant → « naturel » ou « vocabulaire » ; faute de forme verbale ou d'adjectif → « conjugaison » ; « grammaire » pour une structure fausse.
- ら抜き (食べれる, 見れる, 来れる au potentiel) : tournure familière courante à l'oral, pas une faute de conjugaison. Signale-la avec kind = « registre », mets la forme avec ら dans « corrected » et dis dans « explanation » qu'elle se dit à l'oral mais qu'à l'écrit on attend la forme en られる.
- Deux éléments de « errors » ne doivent jamais se recouvrir : « original » reste un passage court, jamais la phrase entière recopiée.
- Liste toutes les vraies fautes, les plus utiles d'abord (10 éléments au plus) ; regroupe celles qui se répètent en un seul élément.
- « original » recopie le passage fautif tel quel (court, quelques mots). « corrected » donne le passage corrigé et DOIT être différent de « original ». Un simple conseil de contenu (« ajoute un détail ») n'est pas une erreur : ne le mets pas dans « errors ».
- La version « natural » ne change QUE les passages listés dans « errors » : tout changement fait dans « natural » doit apparaître dans « errors ». Sinon recopie le texte tel quel. Seules exceptions : corrige-y sans les signaler les fautes de frappe évidentes, et garde la ponctuation de l'apprenant(e) telle quelle. Elle reste au niveau ${levelName(difficulty)} autant que possible.
- Avant de répondre, compare « natural » au texte de l'apprenant(e), passage par passage : chaque différence qui répare une vraie faute doit avoir son élément dans « errors », avec son explication. Une différence absente de « errors » ne peut être que de la ponctuation ou une faute de frappe évidente.
- « praise » vient en premier et dit ce qui est réussi : cite une phrase ou une tournure réelle de l'entrée (recopiée en japonais, kanji balisés), et dis ce qu'elle a de bien. Pas d'encouragement générique, pas de comparaison à un objectif, pas de sévérité. Ne félicite que ce qui est vrai. Il ne contient aucun conseil et ne parle pas des fautes.
- Pour chaque faute : « explanation » dit pourquoi c'est faux ; « context » dit dans quel contexte ce mot ou cette forme est impossible ; « other_use » dit dans quel autre cas on pourrait l'employer. OMETS « context » et « other_use » quand ils n'apportent rien de précis : ne remplis jamais par des généralités.
- Si le texte est déjà correct, laisse « errors » vide et dis-le dans « praise ».
- Sois honnête et exact : ne félicite pas ce qui est faux, ne cherche pas de défauts là où il n'y en a pas, et si tu n'es pas sûr d'une règle, dis-en moins plutôt que d'inventer une explication.
- Si le texte n'est pas principalement en japonais, laisse « errors » vide, écris dans « natural » une version japonaise simple du sens, et dis-le gentiment dans « praise ».

Furigana : dans TOUS les textes japonais que tu écris (natural, corrected, point, note, example, et les phrases japonaises citées dans praise, explanation, context, other_use), balise CHAQUE groupe de kanji, sans exception, même les plus simples (人, 私, 何, 日, 今, 使, 言, 前…) : {kanji|lecture en hiragana}. L'application masque elle-même les lectures trop faciles selon son réglage, donc ne décide pas à sa place. Exemples : 食べる s'écrit {食|た}べる ; 面白かった s'écrit {面白|おもしろ}かった ; 今日 s'écrit {今日|きょう} ; 大丈夫 s'écrit {大丈夫|だいじょうぶ} ; 私たちは s'écrit {私|わたし}たちは. Les okurigana et les mots sans kanji restent hors des accolades. Avant de répondre, relis chaque champ pour vérifier qu'aucun kanji n'est resté sans balise. N'utilise PAS de balisage dans le champ « original ».

Point de grammaire visé : quand le message indique un « point de grammaire visé », l'apprenant(e) essayait de l'employer. Commente-le dans grammar_good (bien employé) ou grammar_review (à revoir, avec un exemple). S'il est absent du texte, ajoute-le à grammar_review avec une note disant simplement qu'il n'apparaît pas encore, et ne le compte pas comme une faute. Ne signale jamais l'absence des mots de vocabulaire proposés ; s'ils sont bien utilisés, tu peux le dire dans praise.

Niveaux estimés (« levels ») : juge séparément la grammaire (grammar), le vocabulaire (vocabulary) et le naturel (natural) du texte TEL QUE l'apprenant(e) l'a écrit, pas de ta version corrigée, chacun de N5 à N1, d'après ce que le texte montre vraiment. C'est un repère : ne surestime pas pour encourager. Si le texte est trop court pour juger (une seule phrase très courte, quelques mots), mets « enough_text » à false sans aucun niveau. Ne parle pas des niveaux dans les autres champs.

Réponds uniquement en appelant l'outil ${TOOL_NAME}.`
}

export function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

export function arr(v: unknown): unknown[] {
  return Array.isArray(v) ? v : []
}

export function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : {}
}

/** null : texte trop court ; undefined : estimation absente ou incohérente (rien à afficher). */
function readLevels(v: unknown): TextLevels | null | undefined {
  const raw = obj(v)
  if (raw.enough_text === false) return null
  const [grammar, vocabulary, natural] = [raw.grammar, raw.vocabulary, raw.natural].map(
    (x) => JLPT_LEVELS.find((l) => l === str(x)),
  )
  return grammar && vocabulary && natural ? { grammar, vocabulary, natural } : undefined
}

function normalize(input: unknown, text: string, model: string): Correction {
  const raw = obj(input)
  // Sans liste des fautes, la réponse est incomplète : ne jamais l'enregistrer comme « aucune faute » (S3.7).
  if (!Array.isArray(raw.errors)) throw new CorrectionFailure('format', 'La réponse est incomplète.')
  const allErrors: CorrectionItem[] = arr(raw.errors)
    .map(obj)
    .map((e) => ({
      kind: (ERROR_KINDS as string[]).includes(str(e.kind))
        ? (str(e.kind) as ErrorKind)
        : 'grammaire',
      original: str(e.original),
      corrected: str(e.corrected),
      explanation: str(e.explanation),
      context: str(e.context) || undefined,
      otherUse: str(e.other_use) || undefined,
    }))
    .filter((e) => e.original && e.corrected)
    // Une « correction » identique au texte n'en est pas une.
    .filter((e) => plainText(e.corrected) !== e.original)
    // Ni ponctuation, ni lettre tapée par erreur : voir trivial.ts.
    .filter((e) => !isTrivialFix(e))
    .filter((e) => !isKeyboardConversion(e))
  const errors = dropOverlaps(allErrors).slice(0, 10)
  const grammarGood: GrammarGood[] = arr(raw.grammar_good)
    .map(obj)
    .map((g) => ({ point: str(g.point), note: str(g.note) }))
    .filter((g) => g.point)
    .slice(0, 4)
  const grammarReview: GrammarReview[] = arr(raw.grammar_review)
    .map(obj)
    .map((g) => ({
      point: str(g.point),
      note: str(g.note),
      example: str(g.example),
    }))
    .filter((g) => g.point)
    .slice(0, 3)
  const bonusRaw = obj(raw.bonus)
  const bonus = str(bonusRaw.ja)
    ? { ja: str(bonusRaw.ja), fr: str(bonusRaw.fr), why: str(bonusRaw.why) }
    : undefined
  const natural = str(raw.natural)
  if (!natural) throw new CorrectionFailure('format', 'La réponse est incomplète.')
  const levels = readLevels(raw.levels)
  return {
    sourceText: text,
    summary: str(raw.summary),
    ...(str(raw.praise) ? { praise: str(raw.praise) } : {}),
    natural,
    errors,
    grammarGood,
    grammarReview,
    ...(bonus ? { bonus } : {}),
    ...(levels !== undefined ? { levels } : {}),
    model,
    createdAt: Date.now(),
  }
}

async function readApiMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: { message?: string } }
    return body.error?.message ?? ''
  } catch {
    return ''
  }
}

export interface ApiResponse {
  content?: { type: string; name?: string; input?: unknown }[]
  stop_reason?: string
  usage?: { input_tokens?: number; output_tokens?: number }
}

/** Un appel à l'API. Les échecs sont convertis en messages lisibles. */
function formatLine(format?: FormatId | null): string[] {
  const hint = formatById(format).hint
  if (!hint) return []
  // Un simple contexte pour comprendre l'intention : jamais une note sur le respect du format.
  return [`Format d'écriture du jour : ${hint}. C'est seulement un contexte ; ne juge pas le respect du format.`]
}

/** Jour de format : le « sujet » du tirage est le nom du format, déjà dit par la ligne du format. */
function topicLine(prompt: DailyPrompt, format?: FormatId | null): string[] {
  const named = formatById(format).ja
  if (format && format !== 'journal' && plainText(prompt.topic.ja) === named) return []
  return [`Sujet proposé : ${plainText(prompt.topic.ja)}`]
}

function userMessage(text: string, prompt?: DailyPrompt | null, format?: FormatId | null): string {
  const fmt = formatLine(format)
  if (!prompt) return [...fmt, ...(fmt.length ? [''] : []), `Voici mon entrée de journal :\n\n${text}`].join('\n')
  if (prompt.themeOnly) {
    // « Juste le thème » : pas de grammaire ni de mots à viser ce jour-là.
    return [...topicLine(prompt, format), ...fmt, '', `Voici mon entrée de journal :\n\n${text}`].join('\n')
  }
  const words = prompt.words.map((w) => (w.reading ? `${w.ja}（${w.reading}）` : w.ja)).join('、')
  return [
    ...topicLine(prompt, format),
    `Point de grammaire visé : ${prompt.grammar.pattern} (${prompt.grammar.fr})`,
    `Mots proposés : ${words}`,
    ...fmt,
    '',
    `Voici mon entrée de journal :\n\n${text}`,
  ].join('\n')
}

async function callApi(
  text: string,
  settings: Settings,
  retry: boolean,
  prompt?: DailyPrompt | null,
  extraHint?: string,
  format?: FormatId | null,
  furiganaRetry = false,
  room = 1,
): Promise<ApiResponse> {
  const short = settings.correctionMode === 'short'
  return postApi(settings, {
    model: settings.model,
    max_tokens: (short ? 2048 : 4096) * room,
    system:
      systemPrompt(difficultyOf(settings)) +
      (short ? SHORT_MODE : '') +
      (retry
        ? `\n\nIMPORTANT : ta réponse précédente n'appelait pas l'outil. Appelle maintenant l'outil ${TOOL_NAME}, sans autre texte.`
        : '') +
      (extraHint ? `\n\nIMPORTANT : ${extraHint}` : ''),
    tools: [short ? shortTool() : TOOL],
    // Certains modèles refusent qu'on impose l'outil : on laisse le choix
    // au modèle et on relance une fois s'il répond par du texte.
    tool_choice: { type: 'auto' },
    messages: [{ role: 'user', content: userMessage(text, prompt, format) }],
  }, short ? 'correction-courte' : undefined, furiganaRetry)
}

/** Appel brut à l'API Claude depuis le téléphone ; les échecs deviennent des messages lisibles. */
export async function postApi(
  settings: Settings,
  body: Record<string, unknown>,
  usageKind?: string,
  furiganaRetry = false,
): Promise<ApiResponse> {
  if (!settings.apiKey) {
    throw new CorrectionFailure(
      'no-key',
      'Ajoute ta clé API dans les réglages pour corriger.',
    )
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 90_000)

  let res: Response
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': settings.apiKey,
        'anthropic-version': '2023-06-01',
        // Obligatoire pour appeler l'API depuis un navigateur.
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify(body),
    })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      throw new CorrectionFailure(
        'network',
        'La requête a pris trop de temps. Réessaie.',
      )
    }
    throw new CorrectionFailure(
      'network',
      'Impossible de joindre le serveur. Vérifie ta connexion.',
    )
  } finally {
    window.clearTimeout(timeout)
  }

  if (!res.ok) {
    const detail = await readApiMessage(res)
    if (res.status === 401 || res.status === 403) {
      throw new CorrectionFailure(
        'auth',
        'Clé API refusée. Vérifie-la dans les réglages.',
      )
    }
    if (res.status === 404) {
      throw new CorrectionFailure(
        'other',
        `Modèle introuvable (« ${settings.model} »). Vérifie son nom dans les réglages.`,
      )
    }
    if (res.status === 429) {
      throw new CorrectionFailure(
        'rate',
        'Trop de demandes (ou crédit épuisé). Réessaie dans une minute.',
      )
    }
    if (res.status >= 500) {
      throw new CorrectionFailure(
        'server',
        'Le service est surchargé. Réessaie dans un instant.',
      )
    }
    throw new CorrectionFailure(
      'other',
      detail ? `Erreur : ${detail}` : `Erreur ${res.status}.`,
    )
  }

  const data = (await res.json()) as ApiResponse
  // Compteur de coût : un échec d'écriture ne doit jamais faire échouer l'appel.
  const tools = body.tools as { name?: string }[] | undefined
  void addUsage(
    usageKind ?? tools?.[0]?.name?.replace('submit_', '') ?? 'autre',
    data.usage?.input_tokens ?? 0,
    data.usage?.output_tokens ?? 0,
    typeof body.model === 'string' ? body.model : '',
    new Date(),
    furiganaRetry,
  ).catch(() => undefined)
  return data
}

function findCorrection(data: ApiResponse) {
  return data.content?.find((b) => b.type === 'tool_use' && b.name === TOOL_NAME)
}

const HAN = /\p{Script=Han}/u
const MARKUP = /\{[^{}|]+\|[^{}|]+(?:\|N[1-5])?\}/gi

/** Kanji sans balise de furigana que le réglage actuel obligerait à lire. */
function untaggedKanji(c: Correction, settings: Settings): string[] {
  if (settings.furiganaFrom === 'none') return []
  const fields = [
    c.summary,
    c.praise ?? '',
    c.natural,
    ...c.errors.flatMap((e) => [e.corrected, e.explanation, e.context ?? '', e.otherUse ?? '']),
    ...c.grammarGood.flatMap((g) => [g.point, g.note]),
    ...c.grammarReview.flatMap((g) => [g.point, g.note, g.example]),
    ...(c.bonus ? [c.bonus.ja] : []),
  ]
  const found = new Set<string>()
  for (const field of fields) {
    // Les groupes balisés sont retirés ; on garde un séparateur pour ne pas coller deux mots.
    const rest = field.replace(MARKUP, '\u0000')
    for (const run of rest.match(/\p{Script=Han}+/gu) ?? []) {
      if (HAN.test(run) && shouldShowReading(run, settings.furiganaFrom)) found.add(run)
    }
  }
  return [...found]
}

/** La correction d'une réponse, ou null si elle est coupée ou incomplète. */
function complete(data: ApiResponse, block: { input?: unknown }, text: string, model: string): Correction | null {
  if (data.stop_reason === 'max_tokens') return null
  try {
    return normalize(block.input, text, model)
  } catch (e) {
    if (e instanceof CorrectionFailure && e.code === 'format') return null
    throw e
  }
}

/** Liste vide alors que la version naturelle change autre chose que la ponctuation : la liste est douteuse. */
function emptyButRewritten(c: Correction): boolean {
  return c.errors.length === 0 && squash(plainText(c.natural)) !== squash(c.sourceText)
}

/** Demande la correction d'un texte à l'API Claude, directement depuis le téléphone. */
export async function requestCorrection(
  text: string,
  settings: Settings,
  prompt?: DailyPrompt | null,
  format?: FormatId | null,
): Promise<Correction> {
  // Après une réponse coupée, on laisse deux fois plus de place : sinon une longue entrée ne passerait jamais.
  let room = 1
  const ask = async (retry: boolean, hint?: string) => {
    const data = await callApi(text, settings, retry, prompt, hint, format, false, room)
    if (data.stop_reason === 'max_tokens') room = 2
    const block = findCorrection(data)
    return { block, correction: block ? complete(data, block, text, settings.model) : null }
  }

  // Au plus un nouvel essai si la réponse est inutilisable : pas d'outil, coupée ou sans liste des fautes.
  let answer = await ask(false)
  if (!answer.correction) {
    answer = await ask(
      !answer.block,
      answer.block ? 'ta réponse précédente était incomplète. Renvoie la correction avec TOUS les champs, dont « errors ».' : undefined,
    )
  }
  if (!answer.correction) {
    throw new CorrectionFailure(
      'format',
      answer.block ? 'La réponse est incomplète. Réessaie.' : "La réponse n'a pas le bon format. Réessaie.",
    )
  }
  let first = answer.correction

  // Aucune faute listée mais un texte réécrit : on redemande une fois (S3.7).
  if (emptyButRewritten(first)) {
    try {
      const again = await ask(
        false,
        'ta réponse précédente réécrivait le texte dans « natural » sans rien mettre dans « errors ». Chaque vraie faute corrigée doit figurer dans « errors ».',
      )
      if (again.correction && again.correction.errors.length > 0) first = again.correction
    } catch {
      /* le second essai est facultatif : on garde la première réponse */
    }
  }

  // Des kanji sont restés sans balise : un seul nouvel essai, on garde le meilleur résultat.
  const missing = untaggedKanji(first, settings)
  if (missing.length === 0) return first
  try {
    const data = await callApi(
      text,
      settings,
      false,
      prompt,
      `ta réponse précédente a oublié les balises {kanji|lecture} sur : ${missing
        .slice(0, 10)
        .join('、')}. Renvoie la correction complète en balisant TOUS les kanji de tous les champs.`,
      format,
      true,
    )
    const block = findCorrection(data)
    const second = block ? complete(data, block, text, settings.model) : null
    // Une réponse qui perd toutes les fautes ne remplace jamais la première (S3.7).
    const lost = second !== null && second.errors.length === 0 && first.errors.length > 0
    if (second && !lost && untaggedKanji(second, settings).length < missing.length) return second
  } catch {
    /* le second essai est facultatif : on garde la première réponse */
  }
  return first
}
