import { useEffect, useState } from 'react'
import { loadAnki, listEntries } from '../db'
import { deckVerbs } from '../conj/verbs'
import { writtenDays } from '../stats'
import Seance from '../components/Seance'
import type { Exercise } from '../plan'
import type { AnkiLibrary, Entry, Settings } from '../types'

/** Onglet Exercices : la séance du jour, et rien d'autre (S18.26). */
interface Props {
  settings: Settings
  /** Exercice demandé depuis Stats : il n'y a plus qu'un parcours, on arrive simplement sur la séance. */
  focus?: Exercise | null
  onFocused?: () => void
}

export default function PracticePage({ settings, focus, onFocused }: Props) {
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [library, setLibrary] = useState<AnkiLibrary | null>(null)
  // La séance attend le deck : sans lui, l'étape de conjugaison manquerait au parcours.
  const [libraryReady, setLibraryReady] = useState(false)

  useEffect(() => {
    void listEntries().then(setEntries)
    void loadAnki()
      .then(setLibrary)
      .catch(() => setLibrary(null))
      .finally(() => setLibraryReady(true))
  }, [])

  // La demande venue d'ailleurs est « consommée » dès l'arrivée, pour ne pas revenir à la prochaine visite.
  useEffect(() => {
    if (focus) onFocused?.()
  }, [focus, onFocused])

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

  return (
    <section className="page stats practice">
      <Seance entries={entries} library={library} settings={settings} deck={deckSet} />
    </section>
  )
}
