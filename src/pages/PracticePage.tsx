import { useCallback, useEffect, useState } from 'react'
import { loadAnki, listEntries, loadTwoMinutesDay, todayId } from '../db'
import { deckVerbs } from '../conj/verbs'
import { writtenDays } from '../stats'
import Stamp from '../components/Stamp'
import Chevron from '../components/Chevron'
import ConjSection from '../components/ConjSection'
import { ExerciseFocus } from '../components/ExerciseBlock'
import ErrorQuiz from '../components/ErrorQuiz'
import GrammarFill from '../components/GrammarFill'
import MixedSeries from '../components/MixedSeries'
import Seance from '../components/Seance'
import ParticleDrill from '../components/ParticleDrill'
import TransitivityDrill from '../components/TransitivityDrill'
import type { Exercise } from '../plan'
import type { AnkiLibrary, Entry, Settings } from '../types'

/** Onglet Exercices : « J'ai 2 minutes » en tête, puis quiz d'erreurs, particules, conjugaison et transitivité (avant dans Stats). */
interface Props {
  settings: Settings
  /** Exercice à amener en haut de l'écran en arrivant. */
  focus?: Exercise | null
  onFocused?: () => void
}

export default function PracticePage({ settings, focus, onFocused }: Props) {
  const [mixed, setMixed] = useState(false)
  // La séance du jour est l'écran d'arrivée ; les exercices un par un sont derrière « Autres exercices »
  // (et s'ouvrent d'office quand on vient d'ailleurs pour un exercice précis).
  const [others, setOthers] = useState(Boolean(focus))
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [library, setLibrary] = useState<AnkiLibrary | null>(null)
  // La séance attend le deck : sans lui, l'étape de conjugaison manquerait au parcours.
  const [libraryReady, setLibraryReady] = useState(false)
  // Une série « J'ai 2 minutes » a été terminée aujourd'hui (jamais en retard ni en rouge : juste une coche).
  const [seriesDone, setSeriesDone] = useState(false)

  const refreshSeriesDone = useCallback(() => {
    void loadTwoMinutesDay()
      .then((d) => setSeriesDone(d === todayId()))
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    void listEntries().then(setEntries)
    void loadAnki()
      .then(setLibrary)
      .catch(() => setLibrary(null))
      .finally(() => setLibraryReady(true))
    refreshSeriesDone()
  }, [refreshSeriesDone])

  const ready = entries !== null && libraryReady
  useEffect(() => {
    if (!ready || !focus) return
    const target = document.getElementById(`ex-${focus}`)
    const page = target?.closest('.page')
    if (!target || !page) return
    const show = () => target.scrollIntoView({ block: 'start' })
    show()
    // Les blocs du dessus se remplissent après coup : on reste sur l'exercice tant qu'on ne touche à rien.
    const observer = new ResizeObserver(show)
    observer.observe(page)
    const stop = () => {
      observer.disconnect()
      onFocused?.()
    }
    const timer = window.setTimeout(stop, 1500)
    window.addEventListener('pointerdown', stop, { once: true })
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
      window.removeEventListener('pointerdown', stop)
    }
  }, [ready, focus, onFocused])

  if (!entries || !libraryReady) return null

  if (writtenDays(entries).size === 0) {
    return (
      <section className="page">
        <header className="page-header">
          <h1>Exercices</h1>
          <p className="muted">Écris une première entrée : les exercices apparaîtront ici.</p>
        </header>
      </section>
    )
  }

  const deckSet = new Set(deckVerbs(library).map((v) => v.ja))

  if (!others && !mixed) {
    return (
      <section className="page stats practice">
        <Seance entries={entries} library={library} settings={settings} deck={deckSet} onOthers={() => setOthers(true)} />
      </section>
    )
  }

  if (mixed) {
    return (
      <section className="page stats practice">
        <MixedSeries
          entries={entries}
          library={library}
          furigana={settings.furiganaFrom}
          deck={deckSet}
          onClose={() => {
            setMixed(false)
            refreshSeriesDone()
          }}
        />
      </section>
    )
  }

  return (
    <ExerciseFocus.Provider value={focus ?? null}>
    <section className="page stats practice">
      <header className="page-header practice-head">
        <h1>Exercices</h1>
        <button type="button" className="link fr" onClick={() => setOthers(false)}>
          Retour à la séance du jour
        </button>
      </header>
      <button type="button" className="two-min-card" onClick={() => setMixed(true)}>
        <span className="two-min-key" lang="ja" aria-hidden="true">
          二分
        </span>
        <span className="two-min-text">
          <span className="two-min-name fr">
            J'ai 2 minutes
          </span>
          <small className="fr">
            {seriesDone ? "Fait aujourd'hui · encore 5 questions ?" : '5 questions, sans réglage'}
          </small>
        </span>
        {seriesDone ? <Stamp kind="nibun" size={62} tilt={-6} /> : <Chevron dir="right" size={22} />}
      </button>
      <div id="ex-point">
        <GrammarFill settings={settings} />
      </div>
      <div id="ex-particle">
        <ParticleDrill entries={entries} furigana={settings.furiganaFrom} />
      </div>
      <div id="ex-conjugation">
        <ConjSection library={library} />
      </div>
      <div id="ex-transitivity">
        <TransitivityDrill entries={entries} furigana={settings.furiganaFrom} deck={deckSet} />
      </div>
      {/* « Revoir mes erreurs » est en dernier : il reste verrouillé tant qu'il y a moins de 3 erreurs corrigées. */}
      <div id="ex-errors">
        <ErrorQuiz entries={entries} furigana={settings.furiganaFrom} />
      </div>
    </section>
    </ExerciseFocus.Provider>
  )
}
