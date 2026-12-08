import type { ReactElement } from 'react'
import { STICKER_FR, type StickerId } from '../seanceReward'

/* Dessins faits maison, au trait, comme collés dans un cahier. */
const ART: Record<StickerId, ReactElement> = {
  mikan: (
    <>
      <circle cx="20" cy="23" r="13" fill="#f2a33a" />
      <path d="M20 10c2-6 9-6 11-3-3 4-8 5-11 3z" fill="#7fae5a" />
      <path d="M14 21v.5M26 21v.5M17 27q3 2 6 0" fill="none" />
    </>
  ),
  chat: (
    <>
      <path d="M8 16L9 5l8 6h6l8-6 1 11c3 11-4 18-12 18S5 27 8 16z" fill="#f6d9a8" />
      <path d="M13 21q2-2 4 0M23 21q2-2 4 0M18 27q2 2 4 0M7 24l6 1M33 24l-6 1" fill="none" />
    </>
  ),
  neige: (
    <>
      <circle cx="20" cy="29" r="9" fill="#fff" />
      <circle cx="20" cy="14" r="8" fill="#fff" />
      <path d="M12 20q8 4 16 0l1 4q-9 4-18 0z" fill="#d8655c" />
      <path d="M17 13v.5M23 13v.5" />
    </>
  ),
  moufle: (
    <>
      <path d="M12 24c-9-1-8-13 0-8" fill="#a9c6e8" />
      <path d="M12 31V16c0-14 18-14 18 0v15z" fill="#a9c6e8" />
      <path d="M11 31h20v6H11z" fill="#fff" />
    </>
  ),
  tsubaki: (
    <>
      <path d="M26 30q10-2 11 6-9 3-11-6z" fill="#7fae5a" />
      <circle cx="20" cy="11" r="7.5" fill="#d8655c" />
      <circle cx="29" cy="19" r="7.5" fill="#d8655c" />
      <circle cx="25" cy="29" r="7.5" fill="#d8655c" />
      <circle cx="14" cy="29" r="7.5" fill="#d8655c" />
      <circle cx="11" cy="19" r="7.5" fill="#d8655c" />
      <circle cx="20" cy="21" r="5" fill="#f5cf5a" />
    </>
  ),
  mochi: (
    <>
      <path d="M5 33c0-10 7-14 15-14s15 4 15 14q-15 4-30 0z" fill="#fff" />
      <path d="M10 21c0-7 5-10 10-10s10 3 10 10q-10 4-20 0z" fill="#fff" />
      <circle cx="20" cy="9" r="5" fill="#f2a33a" />
      <path d="M15 28v.5M25 28v.5M18 31q2 1.5 4 0" fill="none" />
    </>
  ),
  bonnet: (
    <>
      <path d="M8 29c0-24 24-24 24 0z" fill="#9fc7a4" />
      <path d="M7 29h26v7H7z" fill="#fff" />
      <circle cx="20" cy="9" r="5" fill="#fff" />
      <path d="M13 29v7M20 29v7M27 29v7" />
    </>
  ),
  lune: (
    <>
      <path d="M26 5C14 6 7 14 7 22s7 14 15 14c6 0 10-3 12-7-13 3-20-12-8-24z" fill="#f5cf5a" />
      <path d="M13 22q2-2 4 0M16 28q2 1.5 4 0" fill="none" />
    </>
  ),
}

export default function Sticker({ id, size = 40 }: { id: StickerId; size?: number }) {
  return (
    <svg className="sticker" width={size} height={size} viewBox="0 0 40 40" role="img" aria-label={`Autocollant : ${STICKER_FR[id]}`}>
      {ART[id]}
    </svg>
  )
}
