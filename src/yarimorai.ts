/*
  てあげる / てくれる / てもらう : qui fait pour qui (S8.5). Banque écrite à l'avance, aucun appel à l'API.
  Trois sortes de questions :
    scene : la même scène des deux côtés (particule + fin du verbe, deux fois) ;
    form  : choisir あげた / くれた / もらった ;
    self  : demander poliment ou corriger une phrase, puis dire si on l'avait.
  Les réponses vont dans l'historique des exercices (clé « ym| »), jamais dans les statistiques d'écriture.
*/

import { parseMarkup, plainText } from './furigana'
import type { QuizHistory } from './quiz'

interface Base {
  id: string
  fr: string
  /** Qui fait l'action. */
  doer: string
  /** Qui en profite. */
  receiver: string
  why: string
}

export interface SceneItem extends Base {
  serie: 'scene'
  /** La personne qui agit (balisée). */
  who: string
  /** Entre la particule et la fin : complément éventuel et verbe en て. */
  middle: string
  /** Particule de « 私 » avec くれる. */
  particle: 'を' | 'に' | 'の'
  /** Avec もらう, から est accepté en plus de に. */
  kara?: boolean
}

export interface FormItem extends Base {
  serie: 'form'
  /** La phrase jusqu'au verbe en て (balisée). */
  stem: string
  answer: 'あげた' | 'くれた' | 'もらった'
}

export interface SelfItem extends Base {
  serie: 'self'
  /** La phrase à corriger, s'il y en a une. */
  wrong?: string
  /** Mots donnés. */
  words?: string
  /** Bonnes réponses, la première est celle qu'on montre en tête (balisées). */
  answers: string[]
}

export type YmItem = SceneItem | FormItem | SelfItem

const W_O = 'Le verbe agit directement sur la personne : を. Avec もらう, celui qui agit prend toujours に.'
const W_NI = 'On donne, montre, apprend ou fait quelque chose à la personne : に. Avec もらう, celui qui agit prend toujours に.'
const W_NO = 'L’action porte sur une chose à la personne : の. Avec もらう, celui qui agit prend toujours に.'
const WHY = { を: W_O, に: W_NI, の: W_NO }

const scene = (id: string, fr: string, who: string, middle: string, particle: SceneItem['particle'], kara = false): SceneItem => ({
  serie: 'scene', id, fr, who, middle, particle, doer: who, receiver: '{私|わたし}', why: WHY[particle], ...(kara ? { kara } : {}),
})

const form = (id: string, fr: string, stem: string, answer: FormItem['answer'], doer: string, receiver: string, why: string): FormItem => ({
  serie: 'form', id, fr, stem, answer, doer, receiver, why,
})

const GIVE = 'Le sujet fait l’action pour quelqu’un d’autre : あげる.'
const COME = 'Le sujet fait l’action pour moi : くれる.'
const GET = 'Le sujet est celui qui profite, celui qui agit prend に : もらう.'

const ME = '{私|わたし}'

export const YARIMORAI: YmItem[] = [
  scene('A1', 'Mon ami m’a invitée.', '{友達|ともだち}', '{誘|さそ}って', 'を'),
  scene('A2', 'Mon ami m’a appris à cuisiner.', '{友達|ともだち}', '{料理|りょうり}を{教|おし}えて', 'に', true),
  scene('A3', 'Mon ami a porté mes bagages.', '{友達|ともだち}', '{荷物|にもつ}を{持|も}って', 'の'),
  scene('A4', 'Mon collègue m’a aidée.', '{同僚|どうりょう}', '{手伝|てつだ}って', 'を'),
  scene('A5', 'Mon amie m’a prêté un livre.', '{友達|ともだち}', '{本|ほん}を{貸|か}して', 'に', true),
  scene('A6', 'Mon collègue a relu mon code.', '{同僚|どうりょう}', 'コードを{見|み}て', 'の'),
  scene('A7', 'Mon compagnon est venu me chercher à la gare.', '{彼|かれ}', '{駅|えき}まで{迎|むか}えに{来|き}て', 'を'),
  scene('A8', 'Ma collègue m’a montré ses photos.', '{同僚|どうりょう}', '{写真|しゃしん}を{見|み}せて', 'に'),
  scene('A9', 'Mon grand frère a réparé mon vélo.', '{兄|あに}', '{自転車|じてんしゃ}を{直|なお}して', 'の'),
  scene('A10', 'Ma grande sœur m’a complimentée.', '{姉|あね}', '{褒|ほ}めて', 'を'),
  scene('A11', 'Ma grand-mère m’a fait un gâteau.', '{祖母|そぼ}', 'ケーキを{作|つく}って', 'に'),
  scene('A12', 'Un inconnu m’a secourue.', '{知|し}らない{人|ひと}', '{助|たす}けて', 'を'),

  form('B1', 'J’ai lu un livre à mon petit frère.', '{私|わたし}は{弟|おとうと}に{本|ほん}を{読|よ}んで', 'あげた', ME, '{弟|おとうと}', GIVE),
  form('B2', 'Un ami m’a envoyé des photos.', '{友達|ともだち}が{写真|しゃしん}を{送|おく}って', 'くれた', '{友達|ともだち}', ME, COME),
  form('B3', 'J’ai fait prendre la photo par un ami.', '{私|わたし}は{友達|ともだち}に{写真|しゃしん}を{撮|と}って', 'もらった', '{友達|ともだち}', ME, GET),
  form('B4', 'Mon compagnon m’a préparé le dîner.', '{彼|かれ}が{夕食|ゆうしょく}を{作|つく}って', 'くれた', '{彼|かれ}', ME, COME),
  form('B5', 'J’ai porté les bagages d’une amie.', '{私|わたし}は{友達|ともだち}の{荷物|にもつ}を{持|も}って', 'あげた', ME, '{友達|ともだち}', GIVE),
  form('B6', 'Je me suis fait couper les cheveux par ma sœur.', '{私|わたし}は{姉|あね}に{髪|かみ}を{切|き}って', 'もらった', '{姉|あね}', ME, GET),
  form('B7', 'Quelqu’un a ramassé mon portefeuille pour moi.', '{知|し}らない{人|ひと}が{財布|さいふ}を{拾|ひろ}って', 'くれた', '{知|し}らない{人|ひと}', ME, COME),
  form('B8', 'J’ai indiqué le chemin à un touriste.', '{私|わたし}は{観光客|かんこうきゃく}に{道|みち}を{教|おし}えて', 'あげた', ME, '{観光客|かんこうきゃく}', GIVE),
  form('B9', 'Un voisin a aidé ma mère, et je lui en suis reconnaissante.', '{隣|となり}の{人|ひと}が{母|はは}を{手伝|てつだ}って', 'くれた', '{隣|となり}の{人|ひと}', '{母|はは}', 'くれる s’emploie aussi quand c’est un proche qui en profite.'),
  form('B10', 'Mon collègue m’a réexpliqué.', '{同僚|どうりょう}がもう{一度|いちど}{説明|せつめい}して', 'くれた', '{同僚|どうりょう}', ME, COME),
  form('B11', 'J’ai fait réparer mon ordinateur par un ami.', '{私|わたし}は{友達|ともだち}にパソコンを{直|なお}して', 'もらった', '{友達|ともだち}', ME, GET),
  form('B12', 'J’ai arrosé les fleurs de ma voisine pour elle.', '{私|わたし}は{隣|となり}の{人|ひと}の{花|はな}に{水|みず}をやって', 'あげた', ME, '{隣|となり}の{人|ひと}', GIVE),

  { serie: 'self', id: 'C1', fr: 'À une amie, familier, avec くれる : « Tu peux m’aider ? »', answers: ['{手伝|てつだ}ってくれない？', '{手伝|てつだ}ってくれる？'], doer: 'ton amie', receiver: ME, why: 'Familier : てくれない？' },
  { serie: 'self', id: 'C2', fr: 'À un collègue, poli, avec くれる : « Pourriez-vous m’envoyer le fichier ? »', words: 'ファイル, {送|おく}る', answers: ['ファイルを{送|おく}ってくれませんか。'], doer: 'ton collègue', receiver: ME, why: 'くれる reste tel quel : てくれませんか.' },
  { serie: 'self', id: 'C3', fr: 'À un inconnu, avec もらう : « Pourriez-vous prendre une photo ? »', words: '{写真|しゃしん}, {撮|と}る', answers: ['{写真|しゃしん}を{撮|と}ってもらえませんか。'], doer: 'l’inconnu', receiver: ME, why: 'もらう se met au potentiel : もらえませんか.' },
  { serie: 'self', id: 'C4', fr: 'À un professeur, très poli : « Pourriez-vous corriger ma rédaction ? »', words: '{作文|さくぶん}, {直|なお}す', answers: ['{作文|さくぶん}を{直|なお}していただけませんか。'], doer: 'le professeur', receiver: ME, why: 'いただく au potentiel : いただけませんか.' },
  { serie: 'self', id: 'C5', fr: 'La professeure a corrigé ma rédaction. Elle est le sujet, forme respectueuse.', words: '{先生|せんせい}, {作文|さくぶん}, {直|なお}す', answers: ['{先生|せんせい}が{作文|さくぶん}を{直|なお}してくださった。', '{先生|せんせい}が{作文|さくぶん}を{直|なお}してくださいました。'], doer: '{先生|せんせい}', receiver: ME, why: 'くれる respectueux : くださる.' },
  { serie: 'self', id: 'C6', fr: 'La professeure a corrigé ma rédaction. « Je » est le sujet, forme humble.', words: '{先生|せんせい}, {作文|さくぶん}, {直|なお}す', answers: ['{私|わたし}は{先生|せんせい}に{作文|さくぶん}を{直|なお}していただいた。', '{先生|せんせい}に{作文|さくぶん}を{直|なお}していただきました。'], doer: '{先生|せんせい}', receiver: ME, why: 'もらう humble : いただく, et celle qui agit prend に.' },
  { serie: 'self', id: 'C7', fr: 'Corrige : « Pourriez-vous m’aider ? »', wrong: '{手伝|てつだ}っていただきませんか。', answers: ['{手伝|てつだ}っていただけませんか。'], doer: 'la personne à qui tu parles', receiver: ME, why: 'Pour demander, il faut le potentiel : いただけませんか.' },
  { serie: 'self', id: 'C8', fr: 'Corrige : « Je me suis fait aider par un ami. »', wrong: '{私|わたし}は{友達|ともだち}が{手伝|てつだ}ってもらった。', answers: ['{私|わたし}は{友達|ともだち}に{手伝|てつだ}ってもらった。'], doer: '{友達|ともだち}', receiver: ME, why: 'Avec もらう, celui qui agit prend に.' },
  { serie: 'self', id: 'C9', fr: 'Corrige : « Mon ami m’a aidée. »', wrong: '{友達|ともだち}が{私|わたし}に{手伝|てつだ}ってくれた。', answers: ['{友達|ともだち}が{私|わたし}を{手伝|てつだ}ってくれた。'], doer: '{友達|ともだち}', receiver: ME, why: '手伝う prend を, et くれる ne change pas la particule.' },
  { serie: 'self', id: 'C10', fr: 'Corrige : « Mon ami a pris une photo pour moi. »', wrong: '{友達|ともだち}が{写真|しゃしん}を{撮|と}ってもらった。', answers: ['{友達|ともだち}が{写真|しゃしん}を{撮|と}ってくれた。', '{友達|ともだち}に{写真|しゃしん}を{撮|と}ってもらった。'], doer: '{友達|ともだち}', receiver: ME, why: 'Si l’ami est le sujet : くれる. Avec もらう, il prend に.' },
]

export const ymKey = (item: YmItem) => `ym|${item.id}`

const clean = (s: string) => s.normalize('NFKC').replace(/[\s。.！!]+/g, '')

const ENDINGS: Record<FormItem['answer'], string[]> = {
  あげた: ['あげた', 'あげました'],
  くれた: ['くれた', 'くれました'],
  もらった: ['もらった', 'もらいました', '貰った', '貰いました'],
}

/** La phrase avant la fin, comme on peut la recopier : en kanji ou en kana, sans ponctuation. */
function spellings(markup: string): string[] {
  const segments = parseMarkup(markup)
  return [plainText(markup), segments.map((s) => (s.type === 'text' ? s.text : s.reading)).join('')].map((s) => clean(s).replace(/[、,]/g, ''))
}

/**
 * La fin seule, ou recopiée avec ce qui la précède dans la phrase (`before`, balisé) : « 手伝ってくれた »
 * ou la phrase entière vaut « くれた » (S8.7).
 */
export function checkEnding(answer: FormItem['answer'], typed: string, before = ''): boolean {
  const written = clean(typed).replace(/[、,]/g, '')
  return ENDINGS[answer].some((ending) => {
    if (!written.endsWith(ending)) return false
    const head = written.slice(0, -ending.length)
    return head === '' || spellings(before).some((b) => b.endsWith(head))
  })
}

/** Les quatre cases d'une scène : particule et fin avec くれる, puis avec もらう. */
export function checkScene(item: SceneItem, typed: [string, string, string, string]): { kureru: boolean; morau: boolean } {
  const [p1, e1, p2, e2] = typed.map(clean)
  const [kureru, morau] = sceneSentences(item).map((s) => s.replace(/(くれた|もらった)。$/, ''))
  return {
    kureru: p1 === item.particle && checkEnding('くれた', e1, kureru),
    morau: (p2 === 'に' || (item.kara === true && p2 === 'から')) && checkEnding('もらった', e2, item.kara && p2 === 'から' ? morau.replace('に', 'から') : morau),
  }
}

/** Les deux phrases justes d'une scène (balisées). */
export function sceneSentences(item: SceneItem): [string, string] {
  return [
    `${item.who}が{私|わたし}${item.particle}${item.middle}くれた。`,
    `{私|わたし}は${item.who}に${item.middle}もらった。`,
  ]
}

/** La phrase montrée à l'écran de fin de séance. */
export function ymSentence(item: YmItem): string {
  if (item.serie === 'scene') return sceneSentences(item)[0]
  if (item.serie === 'form') return `${item.stem}${item.answer}。`
  return item.answers[0]
}

const DAY = 86_400_000

export const ymMissed = (item: YmItem, history: QuizHistory) => {
  const h = history[ymKey(item)]
  return !!h && h.wrong > h.right
}

function weight(item: YmItem, history: QuizHistory, now: number): number {
  const h = history[ymKey(item)]
  if (!h) return 2
  if (now - h.last < DAY * 0.8) return 0.05
  if (h.wrong > h.right) return 6
  // Réussie : elle s'espace, de plus en plus.
  return 1 / (1 + h.right)
}

function drawOne(pool: YmItem[], history: QuizHistory, now: number, rand: () => number): YmItem {
  const weights = pool.map((i) => weight(i, history, now))
  let roll = rand() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i]
    if (roll < 0) return pool[i]
  }
  return pool[pool.length - 1]
}

/** `count` questions : d'abord une ratée un autre jour, au moins une scène, puis au hasard selon l'historique. */
export function buildYarimorai(history: QuizHistory, count: number, rand: () => number = Math.random, now = Date.now()): YmItem[] {
  const left = YARIMORAI.filter((i) => !history[ymKey(i)]?.hidden)
  const chosen: YmItem[] = []
  const take = (item: YmItem) => {
    chosen.push(item)
    left.splice(left.indexOf(item), 1)
  }
  const due = left.filter((i) => ymMissed(i, history) && now - history[ymKey(i)].last >= DAY * 0.8)
  if (count > 0 && due.length > 0) take(due[Math.floor(rand() * due.length)])
  const scenes = left.filter((i) => i.serie === 'scene')
  if (chosen.length < count && !chosen.some((i) => i.serie === 'scene') && scenes.length > 0) take(drawOne(scenes, history, now, rand))
  while (chosen.length < count && left.length > 0) take(drawOne(left, history, now, rand))
  return chosen
}
