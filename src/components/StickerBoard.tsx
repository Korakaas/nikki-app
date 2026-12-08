import { monthOf, type BoardItem } from '../seanceReward'
import Sticker from './Sticker'

/** La planche du mois : les autocollants des entrées et des séances (S7.8, S7.10). */
export default function StickerBoard({ day, items }: { day: string; items: BoardItem[] }) {
  // Un mois bien rempli (jusqu'à 62) : des autocollants plus petits, pour que tout reste visible.
  const size = items.length > 24 ? 28 : 38
  return (
    <div className="seance-board">
      <p className="fr muted">Ta planche {monthOf(day)}</p>
      <div>
        {items.map((x) => (
          <Sticker key={x.key} id={x.sticker} size={size} />
        ))}
      </div>
    </div>
  )
}
