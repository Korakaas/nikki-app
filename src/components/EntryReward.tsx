import { useEffect } from 'react'
import { type BoardItem, type StickerId } from '../seanceReward'
import Sticker from './Sticker'
import StickerBoard from './StickerBoard'

interface Props {
  day: string
  today: string
  sticker: StickerId
  items: BoardItem[]
  /** Où en est la correction, derrière. */
  correction: 'running' | 'ready' | 'offline' | 'failed'
  onClose: () => void
}

const NOTE = {
  running: 'La correction arrive derrière.',
  ready: 'Ta correction est prête.',
  offline: 'La correction partira quand tu auras du réseau.',
  failed: 'La correction n’est pas passée : le détail est sous ton texte.',
}

/** L'autocollant de l'entrée (S7.10) : il monte du bas au moment de « Corriger », sans retarder la correction. */
export default function EntryReward({ day, today, sticker, items, correction, onClose }: Props) {
  useEffect(() => {
    navigator.vibrate?.(40)
  }, [])
  const when =
    day === today
      ? 'd’aujourd’hui'
      : `du ${new Date(`${day}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
  return (
    <div
      className="entry-reward"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-reward-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      // Le balayage de la page (changer de jour) ne doit pas passer à travers.
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      <div className="entry-reward-sheet">
        <span className="entry-reward-sticker">
          <Sticker id={sticker} size={112} />
        </span>
        <p className="fr">
          <b id="entry-reward-title">Nouvel autocollant !</b>
          <span className="muted">pour ton entrée {when}</span>
        </p>
        <StickerBoard day={day} items={items} />
        <p className="fr green-ink" role="status">
          {NOTE[correction]}
        </p>
        <button type="button" className="sketch seance-go" onClick={onClose}>
          {correction === 'running' || correction === 'ready' ? 'Voir la correction' : 'Fermer'}
        </button>
      </div>
    </div>
  )
}
