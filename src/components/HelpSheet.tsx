import { useEffect, useRef, useState } from 'react'
import { CorrectionFailure } from '../api'
import { loadPhrases, savePhrases } from '../db'
import { Jp, plainText } from '../furigana'
import { phraseKey, searchPhrases, togglePhrase, type SavedPhrase } from '../phrases'
import { MAX_SAY_CHARS, requestSay, type Formulation } from '../say'
import { requestUnblock, type Unblock } from '../unblock'
import type { Settings } from '../types'

type View = 'menu' | 'say' | 'unblock' | 'bank'

interface Props {
  settings: Settings
  /** Texte actuel de l'entrée (jamais modifié ici, seulement lu comme contexte). */
  text: string
  /** Sujet du jour, s'il y en a un. */
  topic?: string
  /** Les amorces ne s'offrent que sur une page vide. */
  canStarters: boolean
  /** La rangée d'amorces est déjà ouverte : la ligne du menu sert alors à la refermer. */
  startersOpen: boolean
  onClose: () => void
  /** Place une phrase à la fin de l'entrée. */
  onAppend: (phrase: string) => void
  onStarters: () => void
  onOpenSettings: () => void
}

function failureMessage(e: unknown): { text: string; noKey: boolean } {
  if (!navigator.onLine) return { text: "Pas de réseau pour l'instant. Réessaie plus tard : ton texte est intact.", noKey: false }
  if (e instanceof CorrectionFailure) return { text: e.message, noKey: e.code === 'no-key' }
  return { text: "Ça n'a pas marché cette fois. Réessaie : ton texte est intact.", noKey: false }
}

/** Feuille « Besoin d'aide ? » : trois façons de se débloquer, sans rien évaluer ni toucher au texte. */
export default function HelpSheet({ settings, text, topic, canStarters, startersOpen, onClose, onAppend, onStarters, onOpenSettings }: Props) {
  const [view, setView] = useState<View>('menu')
  const [bottom, setBottom] = useState(0)
  const sheetRef = useRef<HTMLDivElement>(null)
  // null tant que la banque n'est pas lue : on n'écrit jamais par-dessus une liste qu'on n'a pas.
  const [bank, setBank] = useState<SavedPhrase[] | null>(null)

  useEffect(() => {
    loadPhrases().then(setBank, () => undefined)
  }, [])

  function changeBank(next: SavedPhrase[]) {
    setBank(next)
    void savePhrases(next)
  }

  // Le clavier ne doit pas recouvrir la feuille : on la remonte de sa hauteur.
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const update = () => setBottom(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)))
    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    sheetRef.current?.focus()
  }, [view])

  return (
    <div className="help-backdrop" onClick={onClose}>
      <div
        ref={sheetRef}
        className="help-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Besoin d'aide ?"
        tabIndex={-1}
        style={{ bottom }}
        onClick={(e) => e.stopPropagation()}
      >
        {view === 'menu' && (
          <>
            <h2 className="fr">Besoin d'aide ?</h2>
            <p className="help-sub fr">Rien n'est évalué ici, et ton texte reste intact.</p>
            <button type="button" className="help-row" onClick={() => setView('say')}>
              <span className="help-key" lang="ja">訳</span>
              <span className="help-label fr">
                <b>Comment dit-on… ?</b>
                <small>Écris une phrase en français, Claude te la dit en japonais</small>
              </span>
            </button>
            <button type="button" className="help-row" onClick={() => setView('unblock')}>
              <span className="help-key" lang="ja">困</span>
              <span className="help-label fr">
                <b>Je bloque</b>
                <small>Une question pour t'aider à démarrer, puis une amorce</small>
              </span>
            </button>
            <button type="button" className="help-row" onClick={() => setView('bank')}>
              <span className="help-key" lang="ja">帳</span>
              <span className="help-label fr">
                <b>Mes expressions</b>
                <small>{bankSummary(bank?.length ?? 0)}</small>
              </span>
            </button>
            {canStarters && (
              <button
                type="button"
                className="help-row"
                onClick={() => {
                  onStarters()
                  onClose()
                }}
              >
                <span className="help-key" lang="ja">書</span>
                <span className="help-label fr">
                  <b>{startersOpen ? 'Masquer les amorces' : 'Amorces de phrase'}</b>
                  <small>{startersOpen ? 'Referme la rangée de débuts de phrase' : 'Des débuts de phrase sur le thème du jour'}</small>
                </span>
              </button>
            )}
            <div className="help-actions">
              <button type="button" className="sketch" onClick={onClose}>
                Fermer
              </button>
            </div>
          </>
        )}
        {view === 'say' && (
          <SayView
            settings={settings}
            onBack={() => setView('menu')}
            onClose={onClose}
            onAppend={(p) => {
              onAppend(p)
              onClose()
            }}
            onOpenSettings={onOpenSettings}
            bank={bank}
            onBank={changeBank}
          />
        )}
        {view === 'bank' && bank && (
          <BankView
            furigana={settings.furiganaFrom}
            bank={bank}
            onBank={changeBank}
            onSay={() => setView('say')}
            onBack={() => setView('menu')}
            onAppend={(p) => {
              onAppend(p)
              onClose()
            }}
          />
        )}
        {view === 'unblock' && (
          <UnblockView
            settings={settings}
            text={text}
            topic={topic}
            onClose={onClose}
            onAppend={(p) => {
              onAppend(p)
              onClose()
            }}
            onOpenSettings={onOpenSettings}
          />
        )}
      </div>
    </div>
  )
}

interface SubProps {
  settings: Settings
  onClose: () => void
  onAppend: (phrase: string) => void
  onOpenSettings: () => void
}

function ErrorLine({ error, onOpenSettings }: { error: { text: string; noKey: boolean }; onOpenSettings: () => void }) {
  return (
    <p className="help-error fr" role="alert">
      {error.text}{' '}
      {error.noKey && (
        <button type="button" className="link" onClick={onOpenSettings}>
          Ouvrir les réglages
        </button>
      )}
    </p>
  )
}

function bankSummary(count: number): string {
  if (count === 0) return 'Les phrases que tu veux retrouver'
  return count === 1 ? 'La phrase que tu as gardée' : `Les ${count} phrases que tu as gardées`
}

interface BankProps {
  bank: SavedPhrase[]
  onBank: (next: SavedPhrase[]) => void
}

function SayView({
  settings,
  onBack,
  onClose,
  onAppend,
  onOpenSettings,
  bank,
  onBank,
}: SubProps & { onBack: () => void; bank: SavedPhrase[] | null; onBank: BankProps['onBank'] }) {
  const [french, setFrench] = useState('')
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [results, setResults] = useState<Formulation[]>([])
  const [error, setError] = useState<{ text: string; noKey: boolean } | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  /** La phrase française qui a donné les résultats affichés, même si le champ change ensuite. */
  const [asked, setAsked] = useState('')

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function ask() {
    const q = french.trim()
    if (!q || phase === 'loading') return
    setPhase('loading')
    setError(null)
    try {
      setResults(await requestSay(settings, q))
      setAsked(q)
      setPhase('done')
    } catch (e) {
      setError(failureMessage(e))
      setPhase('error')
    }
  }

  return (
    <>
      <h2 className="fr">
        <span lang="ja">訳</span> Comment dit-on… ?
      </h2>
      <label className="help-sub fr" htmlFor="help-say">
        En français, une phrase ou une expression
      </label>
      <textarea
        id="help-say"
        ref={inputRef}
        className="help-input fr"
        rows={2}
        maxLength={MAX_SAY_CHARS}
        value={french}
        placeholder="Je suis fatiguée mais contente"
        onChange={(e) => setFrench(e.target.value)}
      />
      <div className="help-actions">
        <button type="button" className="sketch primary" disabled={!french.trim() || phase === 'loading'} onClick={() => void ask()}>
          {phase === 'loading' ? 'Je cherche…' : 'Dire en japonais'}
        </button>
        <button type="button" className="sketch" onClick={onBack}>
          Retour
        </button>
      </div>
      {phase === 'error' && error && <ErrorLine error={error} onOpenSettings={onOpenSettings} />}
      {phase === 'done' && (
        <>
          {results.map((r, i) => (
            <div className="help-card" key={`${r.ja}-${i}`}>
              <span className="help-ja" lang="ja">
                <Jp text={r.ja} furigana={settings.furiganaFrom} />
              </span>
              {r.reading && (
                <span className="help-reading" lang="ja">
                  {r.reading}
                  {r.level && <span className="help-level fr">{r.level}</span>}
                </span>
              )}
              {!r.reading && r.level && <span className="help-level fr">{r.level}</span>}
              <div className="help-card-actions">
                <button type="button" className={i === 0 ? 'sketch primary' : 'sketch'} onClick={() => onAppend(plainText(r.ja))}>
                  Ajouter à l'entrée
                </button>
                {bank && (
                  <button
                    type="button"
                    className="sketch help-keep"
                    aria-pressed={bank.some((p) => phraseKey(p.ja) === phraseKey(r.ja))}
                    onClick={() => onBank(togglePhrase(bank, { ...r, fr: asked, savedAt: Date.now() }))}
                  >
                    {bank.some((p) => phraseKey(p.ja) === phraseKey(r.ja)) ? 'Gardée ✓' : 'Garder'}
                  </button>
                )}
              </div>
            </div>
          ))}
          <p className="help-sub fr">Un tap sur « Ajouter » place la phrase à la fin de ton entrée.</p>
        </>
      )}
      {phase !== 'done' && phase !== 'error' && (
        <div className="help-actions help-close">
          <button type="button" className="link" onClick={onClose}>
            Fermer
          </button>
        </div>
      )}
    </>
  )
}

/** La banque d'expressions (S4.4) : chercher, réutiliser, retirer. */
function BankView({
  furigana,
  bank,
  onBank,
  onSay,
  onBack,
  onAppend,
}: BankProps & { furigana: Settings['furiganaFrom']; onSay: () => void; onBack: () => void; onAppend: (phrase: string) => void }) {
  const [query, setQuery] = useState('')
  // L'ordre à l'ouverture est gardé : une expression retirée reste à sa place, avec « Annuler ».
  const [shown] = useState(() => [...bank].sort((a, b) => b.savedAt - a.savedAt))
  const kept = new Set(bank.map((p) => phraseKey(p.ja)))
  const found = searchPhrases(shown, query)

  return (
    <>
      <h2 className="fr">
        <span lang="ja">帳</span> Mes expressions
      </h2>
      {shown.length === 0 ? (
        <p className="help-empty fr">
          Rien de gardé pour l'instant.
          <br />
          Dans « Comment dit-on… ? », un tap sur « Garder » range la phrase ici.
        </p>
      ) : (
        <>
          <input
            type="search"
            className="help-input help-search fr"
            aria-label="Chercher une expression"
            placeholder="Chercher en français ou en japonais"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {found.length === 0 && <p className="help-sub fr" role="status">Aucune expression ne correspond.</p>}
          {found.map((p) =>
            kept.has(phraseKey(p.ja)) ? (
              <div className="help-card" key={phraseKey(p.ja)}>
                {p.fr && <span className="help-fr fr">{p.fr}</span>}
                <span className="help-ja" lang="ja">
                  <Jp text={p.ja} furigana={furigana} />
                </span>
                <span className="help-reading" lang="ja">
                  {p.reading}
                  {p.level && <span className="help-level fr">{p.level}</span>}
                </span>
                <div className="help-card-actions">
                  <button type="button" className="sketch" onClick={() => onAppend(plainText(p.ja))}>
                    Ajouter à l'entrée
                  </button>
                  <button type="button" className="link help-remove" onClick={() => onBank(togglePhrase(bank, p))}>
                    Retirer
                  </button>
                </div>
              </div>
            ) : (
              <div className="help-card help-removed" key={phraseKey(p.ja)}>
                <span className="help-sub fr" role="status">Expression retirée.</span>
                <button type="button" className="link help-remove" onClick={() => onBank(togglePhrase(bank, p))}>
                  Annuler
                </button>
              </div>
            ),
          )}
        </>
      )}
      <div className="help-actions">
        {shown.length === 0 && (
          <button type="button" className="sketch primary" onClick={onSay}>
            Comment dit-on… ?
          </button>
        )}
        <button type="button" className="sketch" onClick={onBack}>
          Retour
        </button>
      </div>
    </>
  )
}

function UnblockView({ settings, text, topic, onClose, onAppend, onOpenSettings }: SubProps & { text: string; topic?: string }) {
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading')
  const [step, setStep] = useState<1 | 2>(1)
  const [help, setHelp] = useState<Unblock | null>(null)
  const [error, setError] = useState<{ text: string; noKey: boolean } | null>(null)
  const started = useRef(false)

  async function load() {
    setPhase('loading')
    setError(null)
    try {
      setHelp(await requestUnblock(settings, { topic, text }))
      setPhase('ready')
    } catch (e) {
      setError(failureMessage(e))
      setPhase('error')
    }
  }

  useEffect(() => {
    // Un seul appel à l'ouverture (la seconde étape est locale).
    if (started.current) return
    started.current = true
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <h2 className="fr">
        <span lang="ja">困</span> Je bloque
      </h2>
      {phase === 'loading' && <p className="help-sub fr" role="status">Je cherche une question pour toi…</p>}
      {phase === 'error' && error && (
        <>
          <ErrorLine error={error} onOpenSettings={onOpenSettings} />
          <div className="help-actions">
            <button type="button" className="sketch primary" onClick={() => void load()}>
              Réessayer
            </button>
            <button type="button" className="sketch" onClick={onClose}>
              Arrêter
            </button>
          </div>
        </>
      )}
      {phase === 'ready' && help && step === 1 && (
        <>
          <p className="help-sub fr">Étape 1 sur 2 · à ton rythme, tu peux t'arrêter quand tu veux</p>
          <p className="help-quote fr">{help.question}</p>
          <p className="help-sub fr">Réponds-y dans ta tête, même en français.</p>
          <div className="help-actions">
            <button type="button" className="sketch primary" onClick={() => setStep(2)}>
              Une amorce
            </button>
            <button type="button" className="sketch" onClick={onClose}>
              Arrêter
            </button>
          </div>
        </>
      )}
      {phase === 'ready' && help && step === 2 && (
        <>
          <p className="help-sub fr">Étape 2 sur 2</p>
          <p className="help-quote" lang="ja">{help.starter}</p>
          {help.gloss && <p className="help-sub fr">« {help.gloss.replace(/[…\s.]+$/, '')}… » — continue comme tu veux.</p>}
          <div className="help-actions">
            <button type="button" className="sketch primary" onClick={() => onAppend(help.starter)}>
              Écrire à partir de là
            </button>
            <button type="button" className="sketch" onClick={onClose}>
              Arrêter
            </button>
          </div>
        </>
      )}
    </>
  )
}
