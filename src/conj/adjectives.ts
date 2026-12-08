import type { QuizHistory } from '../quiz'

/**
 * Conjugaison des adjectifs (S18.25) : les い-adjectifs et les な-adjectifs.
 * Tout est calculé ici, sans API. La liste est celle de départ, à relire avec Kora.
 */

export type AdjType = 'i' | 'na'

export interface Adjective {
  /** Écriture habituelle (高い, 静か, きれい). */
  ja: string
  /** Lecture en hiragana. */
  reading: string
  fr: string
  type: AdjType
}

export type AdjFormId = 'neg' | 'past' | 'pastNeg' | 'te' | 'adverb'

/** `short` : le nom affiché sur la carte, en français (ou て形, que tu connais déjà des verbes). */
export const ADJ_FORMS: { id: AdjFormId; ja: string; short: string; fr: string }[] = [
  { id: 'neg', ja: '否定', short: 'négatif', fr: 'négatif (n\'est pas)' },
  { id: 'past', ja: '過去', short: 'passé', fr: 'passé (était)' },
  { id: 'pastNeg', ja: '過去否定', short: 'passé négatif', fr: 'passé négatif (n\'était pas)' },
  { id: 'te', ja: 'て形', short: 'て形', fr: 'forme en て (liaison : « …, et… »)' },
  { id: 'adverb', ja: '副詞', short: 'adverbe', fr: 'adverbe (« de façon… »)' },
]

export function adjFormInfo(id: AdjFormId) {
  return ADJ_FORMS.find((f) => f.id === id)!
}

export interface AdjConjugated {
  ja: string
  reading: string
  /** Autres réponses acceptées (kanji ou kana, じゃ à la place de では, 良い pour いい). */
  alternatives: string[]
}

const I_TAIL: Record<AdjFormId, string> = { neg: 'くない', past: 'かった', pastNeg: 'くなかった', te: 'くて', adverb: 'く' }
const NA_TAIL: Record<AdjFormId, string> = { neg: 'ではない', past: 'だった', pastNeg: 'ではなかった', te: 'で', adverb: 'に' }

/** いい se conjugue sur le radical よ- (よくない), jamais sur い-. */
const isIi = (a: Adjective) => a.type === 'i' && a.reading === 'いい'

export function conjugateAdj(a: Adjective, form: AdjFormId): AdjConjugated {
  const extra: string[] = []
  let ja: string
  let reading: string
  if (a.type === 'i') {
    const tail = I_TAIL[form]
    if (isIi(a)) {
      ja = 'よ' + tail
      reading = ja
      extra.push('良' + tail)
    } else {
      ja = a.ja.slice(0, -1) + tail
      reading = a.reading.slice(0, -1) + tail
    }
  } else {
    const tail = NA_TAIL[form]
    ja = a.ja + tail
    reading = a.reading + tail
    // La forme familière : じゃない / じゃなかった.
    if (tail.startsWith('では')) {
      const casual = 'じゃ' + tail.slice(2)
      extra.push(a.ja + casual, a.reading + casual)
    }
  }
  const alternatives = [...new Set([reading, ...extra])].filter((x) => x !== ja)
  return { ja, reading, alternatives }
}

/** Même texte, sans espaces ni point final, en caractères pleine largeur ramenés à la normale. */
function normalize(raw: string): string {
  return raw.normalize('NFKC').replace(/[\s。．.、,]/g, '')
}

export function judgeAdj(a: Adjective, form: AdjFormId, raw: string): 'right' | 'wrong' {
  const typed = normalize(raw)
  if (typed === '') return 'wrong'
  const c = conjugateAdj(a, form)
  return [c.ja, ...c.alternatives].some((x) => normalize(x) === typed) ? 'right' : 'wrong'
}

const RULE: Record<AdjType, Record<AdjFormId, string>> = {
  i: {
    neg: 'い-adjectif : on remplace い par くない.',
    past: 'い-adjectif : on remplace い par かった.',
    pastNeg: 'い-adjectif : on remplace い par くなかった.',
    te: 'い-adjectif : on remplace い par くて.',
    adverb: 'い-adjectif : on remplace い par く.',
  },
  na: {
    neg: 'な-adjectif : on ajoute ではない (じゃない à l\'oral).',
    past: 'な-adjectif : on ajoute だった.',
    pastNeg: 'な-adjectif : on ajoute ではなかった (じゃなかった à l\'oral).',
    te: 'な-adjectif : on ajoute で.',
    adverb: 'な-adjectif : on ajoute に.',
  },
}

export function explainAdj(a: Adjective, form: AdjFormId): string {
  const rule = RULE[a.type][form]
  return isIi(a) ? `${rule} Attention : いい devient よ- (よくない, よかった…).` : rule
}

const i = (ja: string, reading: string, fr: string): Adjective => ({ ja, reading, fr, type: 'i' })
const na = (ja: string, reading: string, fr: string): Adjective => ({ ja, reading, fr, type: 'na' })

/** Adjectifs courants, de départ. */
export const ADJECTIVES: Adjective[] = [
  i('高い', 'たかい', 'haut, cher'), i('安い', 'やすい', 'bon marché'), i('低い', 'ひくい', 'bas'),
  i('大きい', 'おおきい', 'grand'), i('小さい', 'ちいさい', 'petit'), i('新しい', 'あたらしい', 'nouveau'),
  i('古い', 'ふるい', 'vieux (chose)'), i('長い', 'ながい', 'long'), i('短い', 'みじかい', 'court'),
  i('広い', 'ひろい', 'spacieux'), i('狭い', 'せまい', 'étroit'), i('重い', 'おもい', 'lourd'),
  i('軽い', 'かるい', 'léger'), i('強い', 'つよい', 'fort'), i('弱い', 'よわい', 'faible'),
  i('早い', 'はやい', 'tôt'), i('速い', 'はやい', 'rapide'), i('遅い', 'おそい', 'lent, tardif'),
  i('多い', 'おおい', 'nombreux'), i('少ない', 'すくない', 'peu nombreux'), i('近い', 'ちかい', 'proche'),
  i('遠い', 'とおい', 'loin'), i('暑い', 'あつい', 'chaud (météo)'), i('寒い', 'さむい', 'froid (météo)'),
  i('熱い', 'あつい', 'brûlant'), i('冷たい', 'つめたい', 'froid (au toucher)'), i('暖かい', 'あたたかい', 'doux, tiède'),
  i('涼しい', 'すずしい', 'frais'), i('暗い', 'くらい', 'sombre'), i('明るい', 'あかるい', 'clair, lumineux'),
  i('深い', 'ふかい', 'profond'), i('浅い', 'あさい', 'peu profond'), i('厚い', 'あつい', 'épais'),
  i('薄い', 'うすい', 'fin, léger (goût)'), i('太い', 'ふとい', 'gros, épais'), i('細い', 'ほそい', 'fin, mince'),
  i('丸い', 'まるい', 'rond'), i('甘い', 'あまい', 'sucré'), i('辛い', 'からい', 'épicé, piquant'),
  i('苦い', 'にがい', 'amer'), i('酸っぱい', 'すっぱい', 'acide'), i('美味しい', 'おいしい', 'délicieux'),
  i('不味い', 'まずい', 'mauvais (au goût)'), i('楽しい', 'たのしい', 'amusant, agréable'), i('嬉しい', 'うれしい', 'content'),
  i('悲しい', 'かなしい', 'triste'), i('寂しい', 'さびしい', 'seul, solitaire'), i('怖い', 'こわい', 'effrayant'),
  i('恥ずかしい', 'はずかしい', 'gêné, honteux'), i('面白い', 'おもしろい', 'intéressant, drôle'), i('つまらない', 'つまらない', 'ennuyeux'),
  i('難しい', 'むずかしい', 'difficile'), i('易しい', 'やさしい', 'facile'), i('優しい', 'やさしい', 'gentil'),
  i('忙しい', 'いそがしい', 'occupé'), i('眠い', 'ねむい', 'qui a sommeil'), i('痛い', 'いたい', 'douloureux'),
  i('汚い', 'きたない', 'sale'), i('美しい', 'うつくしい', 'beau'), i('かわいい', 'かわいい', 'mignon'),
  i('若い', 'わかい', 'jeune'), i('偉い', 'えらい', 'remarquable'), i('正しい', 'ただしい', 'juste, correct'),
  i('詳しい', 'くわしい', 'détaillé'), i('欲しい', 'ほしい', 'désiré, que l\'on veut'), i('賢い', 'かしこい', 'intelligent'),
  i('懐かしい', 'なつかしい', 'qui rappelle de bons souvenirs'), i('凄い', 'すごい', 'incroyable'), i('素晴らしい', 'すばらしい', 'magnifique'),
  i('羨ましい', 'うらやましい', 'enviable'), i('いい', 'いい', 'bon'),

  na('静か', 'しずか', 'calme'), na('賑やか', 'にぎやか', 'animé'), na('きれい', 'きれい', 'joli, propre'),
  na('有名', 'ゆうめい', 'célèbre'), na('便利', 'べんり', 'pratique'), na('不便', 'ふべん', 'peu pratique'),
  na('元気', 'げんき', 'en forme'), na('親切', 'しんせつ', 'aimable'), na('簡単', 'かんたん', 'simple'),
  na('大変', 'たいへん', 'difficile, éprouvant'), na('好き', 'すき', 'aimé'), na('嫌い', 'きらい', 'détesté'),
  na('上手', 'じょうず', 'habile'), na('下手', 'へた', 'maladroit'), na('得意', 'とくい', 'fort (en)'),
  na('苦手', 'にがて', 'faible (en)'), na('大切', 'たいせつ', 'important, cher'), na('大事', 'だいじ', 'important'),
  na('必要', 'ひつよう', 'nécessaire'), na('無理', 'むり', 'impossible'), na('暇', 'ひま', 'libre (de temps)'),
  na('丈夫', 'じょうぶ', 'solide, robuste'), na('安全', 'あんぜん', 'sûr'), na('危険', 'きけん', 'dangereux'),
  na('健康', 'けんこう', 'en bonne santé'), na('自由', 'じゆう', 'libre'), na('特別', 'とくべつ', 'spécial'),
  na('普通', 'ふつう', 'ordinaire'), na('真面目', 'まじめ', 'sérieux'), na('素敵', 'すてき', 'charmant, superbe'),
  na('立派', 'りっぱ', 'splendide, remarquable'), na('幸せ', 'しあわせ', 'heureux'), na('残念', 'ざんねん', 'dommage'),
  na('心配', 'しんぱい', 'inquiet'), na('楽', 'らく', 'facile, confortable'), na('確か', 'たしか', 'certain, sûr'),
  na('新鮮', 'しんせん', 'frais'), na('清潔', 'せいけつ', 'propre, hygiénique'), na('豊か', 'ゆたか', 'riche, abondant'),
  na('複雑', 'ふくざつ', 'compliqué'), na('正直', 'しょうじき', 'honnête'), na('熱心', 'ねっしん', 'zélé, passionné'),
]

/** Une question : un adjectif et la forme demandée. `key` est la clé de l'historique des exercices. */
export interface AdjItem {
  adj: Adjective
  form: AdjFormId
  key: string
  /** Question tirée de ton journal (S9.7) : le jour de l'entrée et ce que tu avais écrit. */
  fault?: { entryId: string; original: string }
}

/** Faute de conjugaison relevée dans une entrée sur un adjectif de la liste (voir adjFaults.ts). */
export interface AdjFault {
  adj: Adjective
  form: AdjFormId
  entryId: string
  original: string
  /** Moment de la correction qui l'a relevée. */
  at: number
}

export const adjKey = (a: Adjective, form: AdjFormId) => `adj|${a.ja}|${a.reading}|${form}`

const DAY = 86_400_000

/**
 * Les questions d'adjectifs : d'abord les fautes de ton journal pas encore retravaillées (S9.7), puis celles que tu as ratées reviennent d'abord (les plus anciennes en premier), puis un tirage
 * au hasard qui laisse de côté ce qui vient d'être réussi ; jamais deux fois le même adjectif dans une série.
 */
export function buildAdjectiveDrill(
  history: QuizHistory,
  count: number,
  rand: () => number = Math.random,
  now: number = Date.now(),
  faults: AdjFault[] = [],
): AdjItem[] {
  const all: AdjItem[] = []
  for (const adj of ADJECTIVES) for (const f of ADJ_FORMS) all.push({ adj, form: f.id, key: adjKey(adj, f.id) })
  const chosen: AdjItem[] = []
  const used = new Set<string>()
  const take = (item: AdjItem) => {
    chosen.push(item)
    used.add(item.adj.ja + item.adj.reading)
  }
  const free = (item: AdjItem) => !history[item.key]?.hidden && !used.has(item.adj.ja + item.adj.reading)

  // `faults` arrive de la plus récente à la plus ancienne ; une réponse donnée depuis la correction la classe.
  for (const f of faults) {
    if (chosen.length >= count) break
    const item = { adj: f.adj, form: f.form, key: adjKey(f.adj, f.form), fault: { entryId: f.entryId, original: f.original } }
    if (free(item) && (history[item.key]?.last ?? 0) < f.at) take(item)
  }

  const missed = all
    .filter((i) => free(i) && (history[i.key]?.wrong ?? 0) > (history[i.key]?.right ?? 0))
    .sort((a, b) => (history[a.key]?.last ?? 0) - (history[b.key]?.last ?? 0))
  for (const item of missed) {
    if (chosen.length >= count) break
    if (free(item)) take(item)
  }

  const weight = (item: AdjItem): number => {
    const h = history[item.key]
    if (!h) return 2
    if (now - h.last < DAY * 0.8 && h.right >= h.wrong) return 0
    return 1 / (1 + h.right)
  }
  while (chosen.length < count) {
    const pool = all.filter((i) => free(i) && weight(i) > 0)
    if (pool.length === 0) break
    let roll = rand() * pool.reduce((n, i) => n + weight(i), 0)
    let pick = pool[pool.length - 1]
    for (const item of pool) {
      roll -= weight(item)
      if (roll < 0) {
        pick = item
        break
      }
    }
    take(pick)
  }
  return chosen
}
