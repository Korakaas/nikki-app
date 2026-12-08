/*
  Onglet Mémos (S8.6) : des fiches de cours sur les points que tu confonds. Écrites à l'avance,
  lisibles hors ligne, aucun appel à l'API.
*/
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Block from '../components/Block'
import YarimoraiCard from '../components/YarimoraiCard'
import { loadQuizHistory, saveQuizHistory } from '../db'
import { readFlag, writeFlag } from '../flags'
import { Jp } from '../furigana'
import { recordAnswer, type QuizHistory } from '../quiz'
import type { FuriganaFrom, Settings } from '../types'
import { buildYarimorai, ymKey, type YmItem } from '../yarimorai'

const SERIES = 5

function Memo({ id, ja, title, summary, children }: { id: string; ja: string; title: string; summary: string; children: ReactNode }) {
  const key = `nikki-memo-${id}`
  const [open, setOpen] = useState(() => readFlag(key, false))
  return (
    <Block
      role="train"
      ja={ja}
      title={title}
      summary={summary}
      open={open}
      onToggle={() => {
        writeFlag(key, !open)
        setOpen(!open)
      }}
    >
      <div className="memo fr">{children}</div>
    </Block>
  )
}

function Table({ head, rows }: { head: ReactNode[]; rows: ReactNode[][] }) {
  return (
    <table className="memo-table">
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={i}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Du japonais, avec les furigana selon ton réglage. */
function jaWith(furigana: FuriganaFrom) {
  return (text: string) => (
    <span lang="ja">
      <Jp text={text} furigana={furigana} />
    </span>
  )
}

function Yarimorai({ j, onPractice }: { j: (t: string) => ReactNode; onPractice: () => void }) {
  return (
    <>
      <h3>Qui est le sujet ?</h3>
      <Table
        head={['Forme', 'Sujet (は / が)', 'Poli']}
        rows={[
          [j('〜てあげる'), 'celui qui fait, pour quelqu’un d’autre', j('てさしあげる')],
          [j('〜てくれる'), 'celui qui fait, pour moi ou un proche', j('てくださる')],
          [j('〜てもらう'), 'celui qui profite', j('ていただく')],
        ]}
      />
      <h3>を, に ou の ?</h3>
      <p>
        Avec <b>もらう / いただく</b>, celui qui agit prend toujours <b>に</b>.
      </p>
      <p>
        Avec <b>あげる / くれる</b>, on garde la particule du verbe seul :
      </p>
      <Table
        head={['', 'Verbes', 'Exemple']}
        rows={[
          [<b>を</b>, j('{手伝|てつだ}う, {助|たす}ける, {誘|さそ}う, {待|ま}つ'), j('{私|わたし}を{手伝|てつだ}ってくれた')],
          [<b>に</b>, j('{教|おし}える, {貸|か}す, {見|み}せる, {作|つく}る'), j('{私|わたし}に{教|おし}えてくれた')],
          [<b>の</b>, 'une chose à la personne', j('{私|わたし}の{荷物|にもつ}を{持|も}ってくれた')],
        ]}
      />
      <h3>La même scène, des deux côtés</h3>
      <p>
        {j('{友達|ともだち}が{私|わたし}を{手伝|てつだ}ってくれた。')}
        <br />
        {j('{私|わたし}は{友達|ともだち}に{手伝|てつだ}ってもらった。')}
      </p>
      <h3>Demander un service</h3>
      <p>Du plus familier au plus poli :</p>
      <ol>
        <li>{j('{手伝|てつだ}ってくれない？')}</li>
        <li>{j('{手伝|てつだ}ってくれませんか。')}</li>
        <li>{j('{手伝|てつだ}ってもらえませんか。')}</li>
        <li>{j('{手伝|てつだ}っていただけませんか。')}</li>
      </ol>
      <h3>Pièges</h3>
      <ul>
        <li>
          Pour demander, もらう et いただく se mettent au potentiel : {j('いただけませんか')}, pas {j('いただきませんか')}.
        </li>
        <li>
          Face à un supérieur, évite {j('てあげる')} : dis plutôt {j('お{手伝|てつだ}いしましょうか')}.
        </li>
      </ul>
      <button type="button" className="sketch primary memo-go" onClick={onPractice}>
        S’entraîner ({SERIES} questions)
      </button>
    </>
  )
}

const PAIRS: [string, string][] = [
  ['{開|あ}く', '{開|あ}ける'],
  ['{閉|し}まる', '{閉|し}める'],
  ['つく', 'つける'],
  ['{消|き}える', '{消|け}す'],
  ['{始|はじ}まる', '{始|はじ}める'],
  ['{決|き}まる', '{決|き}める'],
  ['{止|と}まる', '{止|と}める'],
  ['{見|み}つかる', '{見|み}つける'],
  ['{入|はい}る', '{入|い}れる'],
  ['{出|で}る', '{出|だ}す'],
  ['{落|お}ちる', '{落|お}とす'],
  ['{壊|こわ}れる', '{壊|こわ}す'],
  ['{直|なお}る', '{直|なお}す'],
  ['{起|お}きる', '{起|お}こす'],
  ['{割|わ}れる', '{割|わ}る'],
  ['{切|き}れる', '{切|き}る'],
]

function Transitivity({ j }: { j: (t: string) => ReactNode }) {
  return (
    <>
      <Table
        head={['', j('{自動詞|じどうし}'), j('{他動詞|たどうし}')]}
        rows={[
          ['Sens', 'la chose change, on ne dit pas qui agit', 'quelqu’un agit sur la chose'],
          ['Particule', <b>が</b>, <b>を</b>],
          ['Exemple', j('ドアが{開|あ}いた'), j('ドアを{開|あ}けた')],
        ]}
      />
      <h3>Les paires courantes</h3>
      <Table head={['が (intransitif)', 'を (transitif)']} rows={PAIRS.map(([a, b]) => [j(a), j(b)])} />
      <h3>Repères</h3>
      <ul>
        <li>Un verbe en <b>〜す</b> est presque toujours transitif : {j('{消|け}す, {出|だ}す, {落|お}とす')}.</li>
        <li>Dans une paire <b>〜aru / 〜eru</b>, {j('〜まる')} est intransitif, {j('〜める')} transitif : {j('{閉|し}まる / {閉|し}める')}.</li>
        <li>Un verbe en <b>〜eru</b> seul ne dit rien : {j('{開|あ}ける')} est transitif, {j('{消|き}える')} intransitif.</li>
        <li>を avec un déplacement ({j('{家|いえ}を{出|で}る')}) ne rend pas le verbe transitif.</li>
      </ul>
      <h3>Avec ている / てある</h3>
      <Table
        head={['Situation', 'Phrase']}
        rows={[
          ['État qu’on constate', j('ドアが{開|あ}いている')],
          ['État préparé exprès', j('ドアが{開|あ}けてある')],
          ['Action en cours', j('ドアを{開|あ}けている')],
        ]}
      />
      <p className="muted">Pour t’entraîner : les étapes « Transitif / intransitif » et « ている / てある » de ta séance.</p>
    </>
  )
}

function Conjugation({ j }: { j: (t: string) => ReactNode }) {
  const forms: [string, string, string, string, string][] = [
    ['ます', '{書|か}きます', '{食|た}べます', 'します', '{来|き}ます'],
    ['ない', '{書|か}かない', '{食|た}べない', 'しない', '{来|こ}ない'],
    ['て', '{書|か}いて', '{食|た}べて', 'して', '{来|き}て'],
    ['た', '{書|か}いた', '{食|た}べた', 'した', '{来|き}た'],
    ['Potentiel', '{書|か}ける', '{食|た}べられる', 'できる', '{来|こ}られる'],
    ['Passif', '{書|か}かれる', '{食|た}べられる', 'される', '{来|こ}られる'],
    ['Causatif', '{書|か}かせる', '{食|た}べさせる', 'させる', '{来|こ}させる'],
    ['Volitif', '{書|か}こう', '{食|た}べよう', 'しよう', '{来|こ}よう'],
    ['ば', '{書|か}けば', '{食|た}べれば', 'すれば', '{来|く}れば'],
  ]
  return (
    <>
      <h3>Trouver le groupe</h3>
      <ul>
        <li><b>Groupe 3</b> : {j('する')} et {j('{来|く}る')}, c’est tout.</li>
        <li><b>Groupe 2</b> : finit par un son en i ou e suivi de る ({j('{見|み}る, {食|た}べる')}).</li>
        <li><b>Groupe 1</b> : tous les autres ({j('{書|か}く, {飲|の}む, {分|わ}かる')}).</li>
        <li>Faux amis du groupe 1 : {j('{帰|かえ}る, {入|はい}る, {走|はし}る, {知|し}る, {切|き}る, {要|い}る, {減|へ}る, しゃべる')}.</li>
      </ul>
      <h3>La forme て au groupe 1</h3>
      <Table
        head={['Fin', 'て', 'Exemple']}
        rows={[
          [j('う, つ, る'), j('って'), j('{買|か}って')],
          [j('む, ぶ, ぬ'), j('んで'), j('{読|よ}んで')],
          [j('く'), j('いて'), j('{書|か}いて')],
          [j('ぐ'), j('いで'), j('{泳|およ}いで')],
          [j('す'), j('して'), j('{話|はな}して')],
        ]}
      />
      <p>
        Exception : {j('{行|い}く → {行|い}って')}. Et un verbe en う fait {j('わない')} : {j('{買|か}わない')}.
      </p>
      <h3>Groupes 1 et 2</h3>
      <Table head={['Forme', j('1 : {書|か}く'), j('2 : {食|た}べる')]} rows={forms.map(([f, a, b]) => [f, j(a), j(b)])} />
      <h3>Groupe 3</h3>
      <Table head={['Forme', j('する'), j('{来|く}る')]} rows={forms.map(([f, , , c, d]) => [f, j(c), j(d)])} />
    </>
  )
}

/** Une série courte, en plein écran comme la séance. */
function Practice({ items, furigana, onAnswer, onClose }: { items: YmItem[]; furigana: FuriganaFrom; onAnswer: (item: YmItem, right: boolean) => void; onClose: () => void }) {
  const [i, setI] = useState(0)

  useEffect(() => {
    document.body.classList.add('seance-run')
    return () => document.body.classList.remove('seance-run')
  }, [])

  const item = items[i]
  const last = i + 1 >= items.length
  return (
    <section className="page seance seance-run-page">
      <div className="seance-top">
        <button type="button" className="seance-close" aria-label="Revenir au mémo (tes réponses sont gardées)" onClick={onClose}>
          ✕
        </button>
        <span className="fr seance-count">
          {i + 1} sur {items.length}
        </span>
        <span className="seance-top-fill" aria-hidden="true" />
      </div>
      <div className="seance-bar" role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={i}>
        <i style={{ width: `${Math.round((i / items.length) * 100)}%` }} />
      </div>
      <YarimoraiCard
        key={item.id}
        item={item}
        furigana={furigana}
        onAnswer={(r) => onAnswer(item, r)}
        onNext={() => (last ? onClose() : setI(i + 1))}
        nextLabel={last ? 'Terminer' : 'Suivante'}
      />
    </section>
  )
}

export default function MemoPage({ settings }: { settings: Settings }) {
  const [items, setItems] = useState<YmItem[] | null>(null)
  const history = useRef<QuizHistory>({})
  const furigana = settings.furiganaFrom
  const j = jaWith(furigana)

  async function practice() {
    history.current = await loadQuizHistory().catch(() => ({}))
    setItems(buildYarimorai(history.current, SERIES))
  }

  if (items) {
    return (
      <Practice
        items={items}
        furigana={furigana}
        onAnswer={(item, right) => {
          history.current = recordAnswer(history.current, ymKey(item), right)
          void saveQuizHistory(history.current).catch(() => undefined)
        }}
        onClose={() => setItems(null)}
      />
    )
  }

  return (
    <section className="page memos">
      <header className="page-header">
        <h1>Mémos</h1>
        <p className="muted fr">Les points à relire quand tu hésites.</p>
      </header>
      <Memo id="yarimorai" ja="授受" title="Qui fait pour qui ?" summary="てあげる, てくれる, てもらう : sujet et particules">
        <Yarimorai j={j} onPractice={() => void practice()} />
      </Memo>
      <Memo id="jita" ja="自他" title="Transitif ou intransitif" summary="が ou を, les paires courantes">
        <Transitivity j={j} />
      </Memo>
      <Memo id="katsuyou" ja="活用" title="Conjuguer selon le groupe" summary="Trouver le groupe, les formes">
        <Conjugation j={j} />
      </Memo>
    </section>
  )
}
