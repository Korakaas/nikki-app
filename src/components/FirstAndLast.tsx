import { useEffect, useRef, useState } from 'react'
import type { Entry, Settings } from '../types'
import CorrectionView from './CorrectionView'

const WEEK = ['日', '月', '火', '水', '木', '金', '土']

/** « 9月14日(月) », avec l'année si ce n'est pas l'année en cours. */
function shortDate(id: string): string {
  const [y, m, d] = id.split('-').map(Number)
  const year = y === new Date().getFullYear() ? '' : `${y}年`
  return `${year}${m}月${d}日(${WEEK[new Date(y, m - 1, d).getDay()]})`
}

function ReadOnlyEntry({ entry, label, settings }: { entry: Entry; label: string; settings: Settings }) {
  const [shown, setShown] = useState(false)
  return (
    <article className="hist-read entry" aria-label={label}>
      <div className="hist-read-head">
        <span lang="ja" className="ep ep-open">
          {shortDate(entry.id)}
        </span>
        <span className="fr">{label}</span>
      </div>
      <div className="entry-body">
        <div className="sheet-wrap">
          <p lang="ja" className="sheet entry-text">
            {entry.text}
          </p>
        </div>
        {entry.correction && (
          <>
            <button type="button" className="sketch" aria-expanded={shown} onClick={() => setShown((v) => !v)}>
              {shown ? 'Masquer la correction' : 'Voir la correction'}
            </button>
            {shown && (
              <CorrectionView
                correction={entry.correction}
                furigana={settings.furiganaFrom}
                stale={entry.correction.sourceText !== entry.text}
                entryId={entry.id}
                settings={settings}
              />
            )}
          </>
        )}
      </div>
    </article>
  )
}

/** Ta première entrée et la plus récente, l'une sous l'autre (S13.2) : à lire, sans note ni comparaison chiffrée. */
export default function FirstAndLast({
  first,
  last,
  settings,
  onClose,
}: {
  first: Entry
  last: Entry
  settings: Settings
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ref.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' })
  }, [])

  return (
    <div ref={ref} className="hist-compare">
      <ReadOnlyEntry key={first.id} entry={first} label="Ta première" settings={settings} />
      <ReadOnlyEntry key={last.id} entry={last} label="Ta dernière" settings={settings} />
      <button type="button" className="sketch hist-read-close" onClick={onClose}>
        Fermer
      </button>
    </div>
  )
}
