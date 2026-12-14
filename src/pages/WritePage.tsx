import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ConjDaily, QuickReview, RewriteCard } from '../components/AfterCorrection'
import Block from '../components/Block'
import Stamp from '../components/Stamp'
import { earnedStamp } from '../stamps'
import CorrectionView from '../components/CorrectionView'
import Decor from '../components/Decor'
import HelpSheet from '../components/HelpSheet'
import EntryReward from '../components/EntryReward'
import { addEntryDay, monthBoard, type BoardItem, type SeanceLog, type StickerId } from '../seanceReward'
import Chevron from '../components/Chevron'
import FormatBlock from '../components/FormatBlock'
import WeekStrip from '../components/WeekStrip'
import { ENTRY_UPDATED, isRunning, runCorrection } from '../corrector'
import { getEntry, listEntries, loadAnki, loadEntryRewards, loadReviews, loadSeanceLog, saveEntry, saveEntryRewards, todayId } from '../db'
import { addDays, countChars, splitDateJa } from '../format'
import { formatOfDay } from '../formats'
import { situationFor, type Situation } from '../prompts/situations'
import { requestLink } from '../link'
import { pickPrompt } from '../prompts/pick'
import { pickStarters } from '../prompts/starters'
import { Jp, plainText } from '../furigana'
import { goodPoints, pagesThisMonth, streakInfo, timesUsed, wordHistory, writtenDays } from '../stats'
import WelcomeBack from '../components/WelcomeBack'
import { difficultyOf, type Correction, type DailyPrompt, type Entry, type EntryPhoto, type EntrySticker, type Settings } from '../types'

interface Props {
  /** Jour affiché (YYYY-MM-DD) : aujourd'hui ou une page passée. */
  id: string
  onChangeDay: (id: string) => void
  settings: Settings
  onOpenSettings: () => void
}

type SaveState = 'idle' | 'saving' | 'saved'

interface Meta {
  correction?: Correction | null
  pending?: boolean
  error?: string
}

function metaOf(entry?: Entry): Meta {
  return {
    correction: entry?.correction,
    pending: entry?.pendingCorrection,
    error: entry?.correctionError,
  }
}

export default function WritePage({ id, onChangeDay, settings, onOpenSettings }: Props) {
  const today = todayId()
  const isToday = id === today
  const [text, setText] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [state, setState] = useState<SaveState>('idle')
  const [meta, setMeta] = useState<Meta>({})
  const [busy, setBusy] = useState(() => isRunning(id))
  const [missingKey, setMissingKey] = useState(false)
  const [prompt, setPrompt] = useState<DailyPrompt | null>(null)
  const [days, setDays] = useState<Set<string>>(() => new Set())
  // Texte du format pour ce jour (S7.7) : fixé à l'ouverture, il ne change pas pendant qu'on écrit.
  const [situation, setSituation] = useState<Situation | null>(null)
  const situationRef = useRef<Situation | null>(null)
  const [photos, setPhotos] = useState<EntryPhoto[]>([])
  const [stickers, setStickers] = useState<EntrySticker[]>([])
  const [linkState, setLinkState] = useState<'idle' | 'loading' | 'error'>('idle')
  const entryRef = useRef<Entry | undefined>(undefined)
  // Grammaire et mots du jour : tirés en mémoire dès l'ouverture, enregistrés avec la première ligne écrite.
  const promptRef = useRef<DailyPrompt | null>(null)
  const dayRef = useRef(id)
  dayRef.current = id
  const timer = useRef<number | undefined>(undefined)
  const textRef = useRef(text)
  textRef.current = text
  const areaRef = useRef<HTMLTextAreaElement>(null)
  // Les amorces ne s'affichent que si on les demande (bouton « Amorces »), jamais d'elles-mêmes.
  const [showStarters, setShowStarters] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [reward, setReward] = useState<{ sticker: StickerId; items: BoardItem[] } | null>(null)
  /** Les autocollants d'entrée, pour le suivi de la semaine (S7.13). */
  const [entryStickers, setEntryStickers] = useState<SeanceLog>({})
  useEffect(() => {
    loadEntryRewards().then(setEntryStickers, () => {})
  }, [])
  const [continueOpen, setContinueOpen] = useState(false)
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null)

  // La feuille grandit avec le texte : la page défile, pas le champ.
  useLayoutEffect(() => {
    const el = areaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [text, loaded])

  useEffect(() => {
    void listEntries().then((all) => setDays(writtenDays(all)))
  }, [])

  useEffect(() => {
    Promise.all([getEntry(id), listEntries()]).then(([entry, all]) => {
      situationRef.current = situationFor(id, all)
      setSituation(situationRef.current)
      entryRef.current = entry
      setText(entry?.text ?? '')
      setMeta(metaOf(entry))
      promptRef.current = entry?.prompt ?? null
      setPrompt(entry?.prompt ?? null)
      setPhotos(entry?.photos ?? [])
      setStickers(entry?.stickers ?? [])
      setLinkState('idle')
      setShowStarters(false)
      setLoaded(true)
      // S5.6a : la grammaire et les mots du jour se tirent seuls, sans rien créer tant qu'on n'a rien écrit.
      // Une ancienne page déjà écrite (sans ces aides) reste telle quelle ; celle d'aujourd'hui en reçoit.
      const written = Boolean(entry?.text.trim())
      if (!entry?.prompt && (id === todayId() || !written)) {
        void draw(0).then((idea) => {
          if (dayRef.current !== id || promptRef.current) return
          promptRef.current = idea
          setPrompt(idea)
          if (entryRef.current) void savePrompt(idea)
        })
      }
    })
  }, [id])

  // Une correction arrive (ou échoue) en arrière-plan : on met à jour l'affichage.
  useEffect(() => {
    const onUpdated = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) return
      void getEntry(id).then((entry) => {
        if (!entry) return
        entryRef.current = entry
        setMeta(metaOf(entry))
        setBusy(isRunning(id))
      })
    }
    window.addEventListener(ENTRY_UPDATED, onUpdated)
    return () => window.removeEventListener(ENTRY_UPDATED, onUpdated)
  }, [id])

  /** Note dans l'entrée le texte avec lequel elle est écrite, à sa première ligne seulement. */
  function keepSituation(entry: Entry, previous: Entry | undefined) {
    if (previous?.text.trim() || !entry.text.trim()) return
    if (situationRef.current) entry.situationId = situationRef.current.id
  }

  async function persist(value: string) {
    const now = Date.now()
    const previous = entryRef.current
    if (!previous && value.trim() === '') {
      setState('idle')
      return
    }
    const entry: Entry = {
      ...previous,
      id,
      text: value,
      createdAt: previous?.createdAt ?? now,
      updatedAt: now,
      format: previous?.format ?? formatOfDay(id),
    }
    if (!entry.prompt && promptRef.current) entry.prompt = promptRef.current
    keepSituation(entry, previous)
    await saveEntry(entry)
    entryRef.current = entry
    setState('saved')
    setDays((prev) => {
      const has = prev.has(id)
      const wants = value.trim() !== ''
      if (has === wants) return prev
      const next = new Set(prev)
      if (wants) next.add(id)
      else next.delete(id)
      return next
    })
  }

  /** Insère une amorce dans l'entrée, puis place le curseur à la fin pour continuer à écrire. */
  function insertStarter(starter: string) {
    setShowStarters(false)
    onChange(starter)
    requestAnimationFrame(() => {
      const area = areaRef.current
      if (!area) return
      area.focus()
      area.setSelectionRange(starter.length, starter.length)
    })
  }

  /** Place une phrase à la fin de l'entrée (sur une nouvelle ligne si l'entrée n'est pas vide), curseur après. */
  function appendPhrase(phrase: string) {
    const current = textRef.current
    const next = current.trim() === '' ? phrase : current + (current.endsWith('\n') ? '' : '\n') + phrase
    setShowStarters(false)
    onChange(next)
    requestAnimationFrame(() => {
      const area = areaRef.current
      if (!area) return
      area.focus()
      area.setSelectionRange(next.length, next.length)
    })
  }

  /**
   * Tire la grammaire et les mots du jour (S5.6a, S5.6b) : ils vont avec le format du jour.
   * `part` : ne change que la grammaire ou que les mots, le reste du jour est gardé.
   */
  async function draw(next: number, part?: 'grammar' | 'words'): Promise<DailyPrompt> {
    const current = promptRef.current
    const all = await listEntries()
    const recentEntries = all.slice(0, 14)
    const proposed = recentEntries.filter((e) => !e.prompt?.themeOnly)
    const recent = proposed
      .map((e) => e.prompt?.grammar.pattern)
      .filter((p): p is string => Boolean(p))
    const recentWords = proposed.slice(0, 10).flatMap((e) => e.prompt?.words.map((w) => w.ja) ?? [])
    const library = await loadAnki().catch(() => null)
    // Le point à viser du dernier bilan reste proposé 3 jours après le bilan,
    // ou jusqu'à ce qu'il ait été bien employé une fois.
    const review = (await loadReviews().catch(() => []))[0]
    const fresh = review && id >= review.to && id <= addDays(review.to, 3)
    const since = review ? goodPoints(all.filter((e) => e.id >= review.to)) : []
    const focus =
      review && fresh && timesUsed(review.focus.pattern, since) < 1 ? review.focus : null
    // « Changer » : ce qui vient d'être proposé aujourd'hui ne revient pas aussitôt.
    const keep = part && current ? current : null
    const wantsGrammar = !part || part === 'grammar'
    const wantsWords = !part || part === 'words'
    const drawn = pickPrompt({
      level: difficultyOf(settings),
      dateId: id,
      variant: next,
      recentPatterns:
        current && wantsGrammar ? [...recent, current.grammar.pattern, ...(current.prevGrammar ?? [])] : recent,
      recentWords:
        current && wantsWords ? [...recentWords, ...current.words.map((w) => w.ja), ...(current.prevWords ?? [])] : recentWords,
      currentTopic: current?.topic.ja,
      fixedTopic: keep?.topic.ja,
      recentTopics: recentEntries
        .map((e) => e.prompt?.topic.ja)
        .filter((t): t is string => Boolean(t)),
      library,
      good: goodPoints(all),
      focus,
      wordHistory: wordHistory(all),
      format: formatOfDay(id),
      situation: situationFor(id, all),
    })
    let idea = drawn
    if (keep) {
      const { link: _oldLink, ...rest } = keep
      void _oldLink
      idea =
        part === 'grammar'
          ? { ...rest, variant: next, grammar: drawn.grammar, prevGrammar: [...(keep.prevGrammar ?? []), keep.grammar.pattern].slice(-10) }
          : { ...rest, variant: next, words: drawn.words, prevWords: [...(keep.prevWords ?? []), ...keep.words.map((w) => w.ja)].slice(-12) }
    } else if (current) {
      idea = {
        ...drawn,
        prevGrammar: [...(current.prevGrammar ?? []), current.grammar.pattern].slice(-10),
        prevWords: [...(current.prevWords ?? []), ...current.words.map((w) => w.ja)].slice(-12),
      }
    }
    if (current?.themeOnly) idea = { ...idea, themeOnly: true }
    return idea
  }

  /** Une demande de Kora (« Changer… », « Tout changer ») : on tire, on affiche, on range dans l'entrée du jour. */
  async function suggest(next: number, part?: 'grammar' | 'words') {
    const idea = await draw(next, part)
    if (dayRef.current !== id) return
    promptRef.current = idea
    setPrompt(idea)
    setLinkState('idle')
    await savePrompt(idea)
  }

  /** Un défi de traduction qui relie la grammaire et les mots (sur demande seulement : jamais d'appel tout seul). */
  async function fetchLink(idea: DailyPrompt) {
    if (!settings.apiKey || !navigator.onLine) return
    const same = (p?: DailyPrompt | null) =>
      !!p && p.variant === idea.variant && p.topic.ja === idea.topic.ja
    setLinkState('loading')
    try {
      const link = await requestLink(idea, settings)
      if (dayRef.current !== id || !same(promptRef.current)) return
      const withLink = { ...idea, link }
      promptRef.current = withLink
      setPrompt((p) => (same(p) ? withLink : p))
      setLinkState('idle')
      await savePrompt(withLink)
    } catch {
      if (same(promptRef.current)) setLinkState('error')
    }
  }

  async function savePrompt(idea: DailyPrompt | null) {
    window.clearTimeout(timer.current)
    timer.current = undefined
    const now = Date.now()
    const previous = entryRef.current
    const value = textRef.current
    if (!previous && value.trim() === '' && !idea) return
    const entry: Entry = {
      ...previous,
      id,
      text: value,
      prompt: idea,
      createdAt: previous?.createdAt ?? now,
      updatedAt: now,
      format: previous?.format ?? formatOfDay(id),
    }
    if (!idea) delete entry.prompt
    keepSituation(entry, previous)
    await saveEntry(entry)
    entryRef.current = entry
  }

  /** Photos et autocollants : enregistrés tout de suite, avec le texte en cours. */
  async function saveDecor(nextPhotos: EntryPhoto[], nextStickers: EntrySticker[]) {
    setPhotos(nextPhotos)
    setStickers(nextStickers)
    window.clearTimeout(timer.current)
    timer.current = undefined
    const now = Date.now()
    const previous = entryRef.current
    const entry: Entry = {
      ...previous,
      id,
      text: textRef.current,
      photos: nextPhotos,
      stickers: nextStickers,
      createdAt: previous?.createdAt ?? now,
      updatedAt: now,
    }
    if (nextPhotos.length === 0) delete entry.photos
    if (nextStickers.length === 0) delete entry.stickers
    keepSituation(entry, previous)
    await saveEntry(entry)
    entryRef.current = entry
  }

  function onChange(value: string) {
    setText(value)
    setState('saving')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void persist(value), 600)
  }

  // Sauvegarde immédiate si on quitte l'écran avant la fin du délai.
  useEffect(() => {
    const flush = () => {
      if (timer.current !== undefined) {
        window.clearTimeout(timer.current)
        timer.current = undefined
        void persist(textRef.current)
      }
    }
    document.addEventListener('visibilitychange', flush)
    return () => {
      document.removeEventListener('visibilitychange', flush)
      flush()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** « Corriger » termine l'entrée : son autocollant (S7.10). Un souci ici ne bloque jamais la correction. */
  async function giveReward(entry: Entry) {
    try {
      const [mine, seances] = await Promise.all([loadEntryRewards(), loadSeanceLog()])
      const won = addEntryDay(mine, seances, entry.id, !!entry.correction)
      if (!won) return
      await saveEntryRewards(won.log)
      setEntryStickers(won.log)
      setReward({ sticker: won.sticker, items: monthBoard(seances, won.log, entry.id) })
    } catch {
      // Pas d'autocollant cette fois-ci ; la correction continue.
    }
  }

  async function onCorrect() {
    window.clearTimeout(timer.current)
    timer.current = undefined
    await persist(textRef.current)
    if (!textRef.current.trim()) return

    if (!settings.apiKey) {
      setMissingKey(true)
      return
    }
    setMissingKey(false)

    const current = entryRef.current
    if (current) await giveReward(current)
    if (!navigator.onLine) {
      // Pas de réseau : la demande attend la prochaine ouverture connectée.
      if (current) {
        const next: Entry = { ...current, pendingCorrection: true }
        delete next.correctionError
        await saveEntry(next)
        entryRef.current = next
        setMeta(metaOf(next))
      }
      return
    }

    // On efface l'ancien message d'erreur pendant la nouvelle tentative.
    setMeta((m) => ({ ...m, error: undefined, pending: false }))
    setBusy(true)
    await runCorrection(id, settings)
    setBusy(false)
  }

  // Balayage horizontal : vers la droite = jour précédent, vers la gauche = jour suivant.
  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0]
    const area = areaRef.current
    // Pas de balayage depuis le bord (geste « retour » d'Android) ni pendant une sélection de texte.
    const selecting = !!area && area.selectionStart !== area.selectionEnd
    const edge = t.clientX < 24 || t.clientX > window.innerWidth - 24
    swipe.current =
      e.touches.length === 1 && !selecting && !edge
        ? { x: t.clientX, y: t.clientY, t: Date.now() }
        : null
  }

  function onTouchEnd(e: React.TouchEvent) {
    const start = swipe.current
    swipe.current = null
    if (!start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Date.now() - start.t > 700) return
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return
    if (dx > 0) onChangeDay(addDays(id, -1))
    else if (!isToday) onChangeDay(addDays(id, 1))
  }

  // Les amorces suivent le thème du sujet du jour ; sans sujet, des amorces générales.
  const starters = useMemo(() => pickStarters(prompt?.topic.ja, id), [prompt?.topic.ja, id])

  if (!loaded) return null

  const hasText = text.trim() !== ''
  const stale = meta.correction ? meta.correction.sourceText !== text : false
  // S18.6 : une entrée corrigée dont le texte n'a pas bougé n'a plus besoin de la barre du bas
  // (compteur, « Aide », « Corriger de nouveau ») : elle revient dès qu'on modifie le texte,
  // ou si une correction est en cours, en attente ou en erreur.
  const showDock = !(meta.correction && hasText && !stale && !busy && !meta.pending && !meta.error)

  const [dateDay, dateWeek] = splitDateJa(id, id.slice(0, 4) !== today.slice(0, 4))

  return (
    <section
      className="page write"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => (swipe.current = null)}
    >
      <header className="page-header">
        <div className="day-nav">
          <button
            type="button"
            className="day-arrow"
            aria-label="Jour précédent"
            onClick={() => onChangeDay(addDays(id, -1))}
          >
            <Chevron dir="left" />
          </button>
          <h1 lang="ja">
            <span className="date-ink">
              <span className="date-day">{dateDay}</span>
              <span className="date-week">{dateWeek}</span>
            </span>
          </h1>
          <button
            type="button"
            className="day-arrow"
            aria-label="Jour suivant"
            disabled={isToday}
            onClick={() => onChangeDay(addDays(id, 1))}
          >
            <Chevron dir="right" />
          </button>
        </div>
        <p className="muted">
          {state === 'saving' && 'Enregistrement…'}
          {state === 'saved' && 'Enregistré sur ce téléphone'}
          {state === 'idle' && ' '}
        </p>
        <WeekStrip
          today={today}
          selected={id}
          written={days}
          stickers={entryStickers}
          pages={pagesThisMonth(days, today)}
          onSelect={onChangeDay}
        />
        {!isToday && (
          <button type="button" className="link muted-link" onClick={() => onChangeDay(today)}>
            Revenir à aujourd'hui
          </button>
        )}
      </header>

      {isToday && loaded && (
        <WelcomeBack
          lastDay={streakInfo(days, today).paused ? streakInfo(days, today).lastDay : null}
          onStart={() => areaRef.current?.focus()}
        />
      )}

      <FormatBlock
        id={id}
        furigana={settings.furiganaFrom}
        text={text}
        prompt={prompt}
        situation={situation}
        linkState={linkState}
        onLink={prompt && settings.apiKey ? () => void fetchLink(prompt) : undefined}
        onAnother={() => void suggest((prompt?.variant ?? 0) + 1)}
        onChangeGrammar={() => void suggest((prompt?.variant ?? 0) + 1, 'grammar')}
        onChangeWords={() => void suggest((prompt?.variant ?? 0) + 1, 'words')}
        onToggleThemeOnly={() => {
          if (!prompt) return
          const next: DailyPrompt = { ...prompt, themeOnly: !prompt.themeOnly }
          if (!next.themeOnly) delete next.themeOnly
          promptRef.current = next
          setPrompt(next)
          void savePrompt(next)
        }}
        onStarter={insertStarter}
      />

      <div className="sheet-wrap">
        <textarea
          ref={areaRef}
          className="sheet editor"
          lang="ja"
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder={isToday ? '今日はどんな一日でしたか？' : 'この日はどんな一日でしたか？'}
          aria-label="Entrée du journal du jour"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
        />
        {/* Tampon de professeur (S18.19) : en haut à droite du texte, juste sous le thème du jour ; il peut recouvrir légèrement le texte. */}
        {meta.correction &&
          (() => {
            const kind = earnedStamp({ text, correction: meta.correction, prompt })
            return kind ? <Stamp kind={kind} size={64} tilt={-9} className="sheet-stamp sheet-stamp-top" /> : null
          })()}
      </div>

      <Decor photos={photos} stickers={stickers} onChange={(p, s) => void saveDecor(p, s)} />

      {missingKey && (
        <p className="problem" role="alert">
          Pour corriger, ajoute ta clé API dans les réglages.{' '}
          <button type="button" className="link" onClick={onOpenSettings}>
            Ouvrir les réglages
          </button>
        </p>
      )}
      {meta.pending && !busy && (
        <p className="notice" role="status">
          Pas de réseau pour l'instant. La correction partira à la prochaine
          ouverture de l'appli avec du réseau.
        </p>
      )}
      {meta.error && !busy && (
        <p className="problem" role="alert">
          {meta.error}
        </p>
      )}

      {meta.correction && hasText && (
        <CorrectionView
          correction={meta.correction}
          furigana={settings.furiganaFrom}
          stale={stale}
          entryId={id}
          settings={settings}
          onOpenSettings={onOpenSettings}
        />
      )}

      {/* « Pour continuer » (S18.14) : replié ; chaque ligne fonctionne comme l'ancienne carte. Le bloc se cache tout seul s'il est vide. */}
      {meta.correction && hasText && (
        <Block
          role="train"
          ja="習"
          title="Pour continuer"
          className="continue-block"
          keepMounted
          open={continueOpen}
          onToggle={() => setContinueOpen((v) => !v)}
        >
          <ul className="rows">
            {!stale && <RewriteCard correction={meta.correction} />}
            <QuickReview currentId={id} correctionKey={meta.correction.createdAt} furigana={settings.furiganaFrom} />
            <ConjDaily correctionKey={meta.correction.createdAt} />
          </ul>
        </Block>
      )}

      {/* Barre du bas : le compteur et « Corriger » restent sous le pouce, même quand la page défile.
          Masquée quand l'entrée est corrigée et que le texte n'a pas changé (showDock). */}
      {showDock && (
      <div className="write-dock">
        {!hasText && showStarters && (
          <div className="starters" lang="ja" role="group" aria-label="Amorces de phrase">
            {starters.map((st) => (
              <button
                key={st.ja}
                type="button"
                className="sketch starter"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertStarter(plainText(st.ja))}
              >
                <span className="starter-ja">
                  <Jp text={st.ja} furigana={settings.furiganaFrom} />
                </span>
                <span className="starter-fr fr">{st.fr}</span>
              </button>
            ))}
          </div>
        )}
        <div className="dock-bar">
          <span className="counter muted">{countChars(text)} 文字</span>
          <button
            type="button"
            className="sketch dock-help fr"
            aria-haspopup="dialog"
            aria-expanded={showHelp}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setShowHelp(true)}
          >
            Aide
          </button>
          <button
            type="button"
            className="sketch primary"
            disabled={!hasText || busy}
            // Garde le clavier ouvert au toucher : sinon la page se réorganise et le tap est perdu.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              areaRef.current?.blur()
              void onCorrect()
            }}
          >
            {busy
              ? 'Correction en cours…'
              : meta.correction
                ? 'Corriger de nouveau'
                : 'Corriger'}
          </button>
        </div>
      </div>
      )}
      {reward && (
        <EntryReward
          day={id}
          today={today}
          sticker={reward.sticker}
          items={reward.items}
          correction={busy ? 'running' : meta.pending ? 'offline' : meta.error ? 'failed' : meta.correction ? 'ready' : 'running'}
          onClose={() => setReward(null)}
        />
      )}
      {showHelp && (
        <HelpSheet
          settings={settings}
          text={text}
          topic={prompt ? `${plainText(prompt.topic.ja)} (${prompt.topic.fr})` : undefined}
          canStarters={!hasText}
          startersOpen={showStarters}
          onClose={() => setShowHelp(false)}
          onAppend={appendPhrase}
          onStarters={() => setShowStarters((v) => !v)}
          onOpenSettings={onOpenSettings}
        />
      )}
    </section>
  )
}
