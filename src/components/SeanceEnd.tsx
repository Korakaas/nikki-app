import { useEffect } from 'react'
import { STAGES, type Win } from '../seance'
import { monthOf, monthStickers, topWins, type SeanceLog, type StickerId } from '../seanceReward'
import Stamp from './Stamp'
import Sticker from './Sticker'

interface Props {
  day: string
  wins: Win[]
  log: SeanceLog
  sticker: StickerId
  /** Faux quand on refait une séance le même jour : pas de second autocollant. */
  isNew: boolean
  onClose: () => void
}

/** Le moment de fin de séance (S7.8) : le tampon claque, tes réussites, l'autocollant du jour. Aucun score. */
export default function SeanceEnd({ day, wins, log, sticker, isNew, onClose }: Props) {
  useEffect(() => {
    // Petite secousse quand le tampon se pose (ignorée par les téléphones qui ne savent pas).
    navigator.vibrate?.(40)
  }, [])
  const shown = topWins(wins)
  return (
    <section className="page seance seance-end">
      <h1 lang="ja">お疲れさま！</h1>
      <p className="fr muted">Séance terminée</p>
      <span className="seance-end-stamp">
        <Stamp kind="nibun" size={138} tilt={-7} />
      </span>
      {shown.length > 0 && (
        <>
          <h2 className="fr">Tu as réussi</h2>
          <ul className="seance-wins">
            {shown.map((x) => (
              <li key={`${x.stage}|${x.ja}`}>
                <span className="green-ink" aria-hidden="true">✓</span>
                <span className="seance-win-text">
                  <span lang="ja">{x.ja}</span>
                  <small className="fr">
                    {STAGES.find((s) => s.id === x.stage)?.fr}
                    {x.again ? ' · raté avant' : ''}
                  </small>
                </span>
                {x.again && <span className="seance-again fr green-ink">enfin !</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="seance-new fr">
        <Sticker id={sticker} size={78} />
        <b>{isNew ? 'Nouvel autocollant !' : 'Ton autocollant du jour'}</b>
      </p>
      <div className="seance-board">
        <p className="fr muted">Ta planche {monthOf(day)}</p>
        <div>
          {monthStickers(log, day).map((x) => (
            <Sticker key={x.day} id={x.sticker} size={38} />
          ))}
        </div>
      </div>
      <div className="seance-grow" />
      <button type="button" className="sketch seance-go" onClick={onClose}>
        Fermer
      </button>
    </section>
  )
}
