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
  kotatsu: (
    <>
      <path d="M8 20h24l5 14q-17 4-34 0z" fill="#d8655c"/>
      <path d="M5 17h30v4H5z" fill="#f6d9a8"/>
      <circle cx="20" cy="12" r="5" fill="#f2a33a"/>
      <path d="M13 22l-3 13M27 22l3 13" fill="none"/>
    </>
  ),
  taiyaki: (
    <>
      <path d="M4 21c5-12 18-12 24-3l8-6q-3 9 0 18l-8-6c-6 9-19 9-24-3z" fill="#e2a65a"/>
      <circle cx="11" cy="18" r="1"/>
      <path d="M6 24q3 1 5-1M17 15q4 6 0 12M23 17q3 4 0 8" fill="none"/>
    </>
  ),
  yakiimo: (
    <>
      <path d="M5 30C8 17 23 12 35 17c-2 13-19 20-30 13z" fill="#a4577a"/>
      <path d="M35 17c-8-1-12 4-11 10 6-1 10-5 11-10z" fill="#f5cf5a"/>
      <path d="M13 12c-3-3 3-4 0-8M21 11c-3-3 3-4 0-8" fill="none"/>
    </>
  ),
  nabe: (
    <>
      <path d="M6 21h28c0 20-28 20-28 0z" fill="#8a6a56"/>
      <path d="M2 21h5M33 21h5" fill="none"/>
      <path d="M6 21c3-9 25-9 28 0z" fill="#b98f6e"/>
      <circle cx="20" cy="13.5" r="2.8" fill="#f6d9a8"/>
      <path d="M13 8c-3-2 2-3 0-6M27 8c-3-2 2-3 0-6" fill="none"/>
    </>
  ),
  daruma: (
    <>
      <path d="M20 4C9 4 5 15 5 23c0 9 7 14 15 14s15-5 15-14c0-8-4-19-15-19z" fill="#d8655c"/>
      <path d="M10 18c0-12 20-12 20 0 0 7-5 10-10 10s-10-3-10-10z" fill="#f6d9a8"/>
      <circle cx="16" cy="18" r="2.6" fill="#fff"/>
      <circle cx="24" cy="18" r="2.6" fill="#fff"/>
      <circle cx="16" cy="18" r="1" fill="#23232b"/>
      <path d="M13 13q3-2 5 0M22 13q3-2 5 0M15 24q3-3 5-1 2-2 5 1M20 31v4M13 31q1 3 3 4M27 31q-1 3-3 4" fill="none"/>
    </>
  ),
  sapin: (
    <>
      <path d="M17 31h6v6h-6z" fill="#b98f6e"/>
      <path d="M20 7l8 10h-4l8 9h-5l7 7H6l7-7H8l8-9h-4z" fill="#7fae5a"/>
      <circle cx="20" cy="6" r="3" fill="#f5cf5a"/>
      <circle cx="17" cy="19" r="1.6" fill="#d8655c"/>
      <circle cx="23" cy="27" r="1.6" fill="#d8655c"/>
    </>
  ),
  etoile: (
    <>
      <path d="M20 4l5 10 11 2-8 8 2 12-10-6-10 6 2-12-8-8 11-2z" fill="#f5cf5a"/>
      <path d="M15 21v.5M25 21v.5M17 25q3 2 6 0" fill="none"/>
    </>
  ),
  cadeau: (
    <>
      <path d="M7 18h26v18H7z" fill="#a9c6e8"/>
      <path d="M5 12h30v7H5z" fill="#a9c6e8"/>
      <path d="M17 12h6v24h-6z" fill="#d8655c"/>
      <path d="M20 12c-3-9-13-8-9-1zM20 12c3-9 13-8 9-1z" fill="#d8655c"/>
    </>
  ),
  cloche: (
    <>
      <circle cx="20" cy="33" r="3.5" fill="#b98f6e"/>
      <path d="M6 31c5-4 3-20 14-23 11 3 9 19 14 23z" fill="#f5cf5a"/>
      <circle cx="20" cy="6" r="2.5" fill="#f5cf5a"/>
      <path d="M11 25h18" fill="none"/>
    </>
  ),
  flocon: (
    <>
      <circle cx="20" cy="20" r="17" fill="#a9c6e8"/>
      <path d="M20 7v26M9 13.5l22 13M9 26.5l22-13M16 9l4 4 4-4M16 31l4-4 4 4M9 19l5-1-1-5M31 21l-5 1 1 5M13 27l1-5-5-1M27 13l-1 5 5 1" fill="none" stroke="#fff"/>
    </>
  ),
  pingouin: (
    <>
      <path d="M20 4c-9 0-12 9-12 18 0 10 5 14 12 14s12-4 12-14c0-9-3-18-12-18z" fill="#5b6a85"/>
      <path d="M20 13c-3-5-10-2-8 5-2 10 1 16 8 16s10-6 8-16c2-7-5-10-8-5z" fill="#fff"/>
      <path d="M16 17v.5M24 17v.5"/>
      <path d="M17 21h6l-3 4z" fill="#f2a33a"/>
      <path d="M12 37h6M22 37h6" fill="none"/>
    </>
  ),
  shiba: (
    <>
      <path d="M7 18L8 4l10 7h4l10-7 1 14c3 11-4 19-13 19S4 29 7 18z" fill="#e2a65a"/>
      <path d="M9 26c4-1 6-5 11-5s7 4 11 5c-2 7-6 10-11 10s-9-3-11-10z" fill="#fff"/>
      <path d="M13 19v.5M27 19v.5M17 30q3 3 6 0" fill="none"/>
      <ellipse cx="20" cy="26" rx="2.4" ry="1.8" fill="#23232b"/>
    </>
  ),
  lapin: (
    <>
      <path d="M4 33c0-12 9-19 19-17 8 2 13 8 13 17z" fill="#fff"/>
      <path d="M19 18C9 15 7 8 11 6s11 4 12 11zM25 17c-2-9 2-15 6-13s2 10-2 15z" fill="#7fae5a"/>
      <circle cx="28" cy="25" r="1.8" fill="#d8655c"/>
    </>
  ),
  echarpe: (
    <>
      <path d="M22 19h10l2 17H24z" fill="#d8655c"/>
      <path d="M6 11c6-8 22-8 28 0 2 8-4 12-14 12S4 19 6 11z" fill="#d8655c"/>
      <path d="M12 11q8 5 16 0M25 36v3M29 36v3M33 36v3M23 28h10" fill="none"/>
    </>
  ),
  bougie: (
    <>
      <path d="M13 18h14v17H13z" fill="#fff"/>
      <path d="M8 35h24v3H8z" fill="#b98f6e"/>
      <path d="M20 3c6 6 7 12 0 13-7-1-6-7 0-13z" fill="#f2a33a"/>
      <path d="M20 16v2M17 26v.5M23 26v.5M18 30q2 1.5 4 0" fill="none"/>
    </>
  ),
  theiere: (
    <>
      <path d="M8 22L2 13l5-1 5 6z" fill="#9fc7a4"/>
      <path d="M29 20c9-4 12 8 1 10" fill="none"/>
      <path d="M9 21c0-12 22-12 22 0 4 18-26 18-22 0z" fill="#9fc7a4"/>
      <path d="M14 13q6-4 12 0" fill="#b98f6e"/>
      <circle cx="20" cy="9" r="2.5" fill="#b98f6e"/>
      <path d="M15 24v.5M25 24v.5M18 28q2 1.5 4 0" fill="none"/>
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
