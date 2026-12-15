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
  kadomatsu: (
    <>
      <path d="M10 27V13l6-4v18z" fill="#7fae5a"/>
      <path d="M17 27V7l6-3v23z" fill="#7fae5a"/>
      <path d="M24 27V15l6-3v15z" fill="#7fae5a"/>
      <path d="M7 14L3 9M7 18L2 16M33 17l5-4M33 21l5-1" fill="none"/>
      <path d="M7 26h26l-3 11H10z" fill="#f6d9a8"/>
      <path d="M8 30h24M9 33h22" fill="none"/>
    </>
  ),
  hinode: (
    <>
      <circle cx="20" cy="21" r="11" fill="#d8655c"/>
      <path d="M2 36c4-10 10-9 14-3 5-9 15-9 22 3z" fill="#5b6a85"/>
      <path d="M20 4v3M7 9l3 3M33 9l-3 3M2 22h4M34 22h4" fill="none"/>
    </>
  ),
  fuji: (
    <>
      <path d="M2 35L15 9h10l13 26z" fill="#5b6a85"/>
      <path d="M15 9h10l5 10-4-2-3 3-3-3-3 3-3-3-4 2z" fill="#fff"/>
    </>
  ),
  taka: (
    <>
      <path d="M13 8c8-5 17 1 15 10 6 4 8 11 8 19l-9-6c-6 7-20 3-20-7 0-5 2-7 3-9z" fill="#b98f6e"/>
      <path d="M13 8c-6 0-10 4-9 11l4-3 2 5 5-7z" fill="#f5cf5a"/>
      <path d="M11 22c2 8 10 11 15 7-7 0-11-4-10-11z" fill="#f6d9a8"/>
      <circle cx="18" cy="12" r="1.6" fill="#23232b"/>
      <path d="M15 9q3-2 7 0M22 20q7 2 9 10" fill="none"/>
    </>
  ),
  nasu: (
    <>
      <path d="M24 10c8 6 12 18 3 24S5 33 7 26s9-1 12-6 1-9 5-10z" fill="#7d5a96"/>
      <path d="M18 11q2-6 8-5t6 9l-4-2-2 4-3-5-5 3z" fill="#7fae5a"/>
      <path d="M27 7q1-4 5-4M14 28v.5M21 30v.5M16 31q1 1.5 3 .5" fill="none"/>
    </>
  ),
  tsuru: (
    <>
      <path d="M14 22c2-7 14-9 19-3l5 8-9-1c-5 5-15 3-15-4z" fill="#fff"/>
      <path d="M29 24l9 3-8 4z" fill="#23232b"/>
      <path d="M17 23C8 22 7 14 12 9l4 2c-4 4-3 8 4 8z" fill="#fff"/>
      <circle cx="13.5" cy="8.5" r="4" fill="#fff"/>
      <path d="M11 5q3-2 6 1-3 1-6-1z" fill="#d8655c"/>
      <path d="M10 8l-7 3 8 1z" fill="#f5cf5a"/>
      <path d="M13 8v.5M21 29l-3 8h-3M26 29l1 8h3" fill="none"/>
    </>
  ),
  kame: (
    <>
      <circle cx="33" cy="24" r="5" fill="#7fae5a"/>
      <path d="M34 23v.5" fill="none"/>
      <path d="M10 29l-2 7h5l2-6zM25 30l2 6h5l-3-8z" fill="#7fae5a"/>
      <path d="M4 29c0-21 27-21 27 0z" fill="#5f8f6b"/>
      <path d="M11 29l3-10h7l3 10M14 19l-3-3M21 19l3-3M4 29l-2 3" fill="none"/>
    </>
  ),
  koma: (
    <>
      <path d="M18 3h4v9h-4z" fill="#b98f6e"/>
      <path d="M5 19c0-10 30-10 30 0L20 37z" fill="#f6d9a8"/>
      <path d="M5 19c0-10 30-10 30 0-6 6-24 6-30 0z" fill="#d8655c"/>
      <circle cx="20" cy="15" r="4" fill="#f5cf5a"/>
      <path d="M10 26q10 5 20 0" fill="none"/>
    </>
  ),
  tako: (
    <>
      <path d="M8 4h24v24H8z" fill="#fff"/>
      <path d="M8 4h24v5H8zM8 23h24v5H8z" fill="#5b6a85"/>
      <circle cx="20" cy="16" r="6" fill="#d8655c"/>
      <path d="M11 28l-4 9M29 28l4 9M20 28q-5 4 0 6t-1 4" fill="none"/>
    </>
  ),
  hagoita: (
    <>
      <path d="M11 4h18l-4 22h-3v12h-4V26h-3z" fill="#f6d9a8"/>
      <circle cx="20" cy="13" r="5.5" fill="#d8655c"/>
      <circle cx="20" cy="13" r="2" fill="#f5cf5a"/>
      <circle cx="33" cy="30" r="3" fill="#23232b"/>
      <path d="M33 27l-4-9q3 2 4 0 2 2 4 0z" fill="#f4b8c4"/>
    </>
  ),
  kendama: (
    <>
      <path d="M18 14h4v20h-4z" fill="#f6d9a8"/>
      <path d="M8 19h24v5H8z" fill="#b98f6e"/>
      <path d="M6 17h6v9H6zM28 17h6v9h-6z" fill="#f6d9a8"/>
      <circle cx="28" cy="8" r="6" fill="#d8655c"/>
      <path d="M22 14q-1-9 1-11t2 0" fill="none"/>
      <path d="M17 34h6v3h-6z" fill="#b98f6e"/>
    </>
  ),
  maneki: (
    <>
      <path d="M27 18c-1-8 2-13 6-12s4 7 1 14z" fill="#fff"/>
      <path d="M9 14L9 4l7 5h8l7-5v10c3 8-2 12-2 16 3 9-21 9-18 0 0-4-4-8-2-16z" fill="#fff"/>
      <path d="M14 16q2-2 4 0M22 16q2-2 4 0M18 20q2 2 4 0" fill="none"/>
      <path d="M11 25q9 4 18 0v3q-9 4-18 0z" fill="#d8655c"/>
      <circle cx="20" cy="30" r="3" fill="#f5cf5a"/>
    </>
  ),
  ema: (
    <>
      <path d="M13 12L20 3l7 9" fill="none"/>
      <path d="M4 17l16-7 16 7v18H4z" fill="#f6d9a8"/>
      <circle cx="20" cy="24" r="5" fill="#d8655c"/>
      <path d="M9 31h22" fill="none"/>
    </>
  ),
  omamori: (
    <>
      <path d="M15 3h10l-2 8h-6z" fill="#f5cf5a"/>
      <path d="M9 14l5-5h12l5 5v23H9z" fill="#d8655c"/>
      <path d="M15 17h10v15H15z" fill="#f6d9a8"/>
      <path d="M20 20v9M17 23h6M18 27h4" fill="none"/>
    </>
  ),
  torii: (
    <>
      <path d="M10 13h4v24h-4zM26 13h4v24h-4z" fill="#d8655c"/>
      <path d="M5 17h30v4H5z" fill="#d8655c"/>
      <path d="M2 6q18 5 36 0l-2 6q-16 4-32 0z" fill="#d8655c"/>
      <path d="M18 12h4v5h-4z" fill="#f5cf5a"/>
    </>
  ),
  koban: (
    <>
      <ellipse cx="20" cy="20" rx="12" ry="17" fill="#f5cf5a"/>
      <ellipse cx="20" cy="20" rx="7.5" ry="12" fill="none"/>
      <path d="M16 14h8M20 14v12M16 20h8M16 26h8" fill="none"/>
    </>
  ),
  ozoni: (
    <>
      <path d="M4 18h32c0 22-32 22-32 0z" fill="#d8655c"/>
      <ellipse cx="20" cy="18" rx="16" ry="5" fill="#f6d9a8"/>
      <path d="M12 14h10v6H12z" fill="#fff"/>
      <circle cx="27" cy="18" r="3" fill="#f2a33a"/>
      <path d="M23 21l5-1M13 9c-3-2 2-3 0-6M25 9c-3-2 2-3 0-6" fill="none"/>
      <path d="M14 33h12v4H14z" fill="#8a6a56"/>
    </>
  ),
  osechi: (
    <>
      <path d="M5 14h30v23H5z" fill="#8a6a56"/>
      <path d="M8 17h11v8H8z" fill="#f5cf5a"/>
      <path d="M21 17h11v8H21z" fill="#d8655c"/>
      <path d="M8 27h11v7H8z" fill="#7fae5a"/>
      <path d="M21 27h11v7H21z" fill="#fff"/>
      <circle cx="26.5" cy="30.5" r="2" fill="#f2a33a"/>
      <path d="M9 8h22l4 6H5z" fill="#d8655c"/>
    </>
  ),
  ume: (
    <>
      <circle cx="20" cy="10" r="8" fill="#f4b8c4"/>
      <circle cx="30" cy="18" r="8" fill="#f4b8c4"/>
      <circle cx="26" cy="30" r="8" fill="#f4b8c4"/>
      <circle cx="14" cy="30" r="8" fill="#f4b8c4"/>
      <circle cx="10" cy="18" r="8" fill="#f4b8c4"/>
      <circle cx="20" cy="21" r="5" fill="#f5cf5a"/>
      <path d="M20 21v-6M20 21l6-2M20 21l4 5M20 21l-4 5M20 21l-6-2" fill="none"/>
    </>
  ),
  take: (
    <>
      <path d="M11 4h7v33h-7z" fill="#7fae5a"/>
      <path d="M23 11h6v26h-6z" fill="#9fc7a4"/>
      <path d="M11 15h7M11 26h7M23 21h6M23 30h6" fill="none"/>
      <path d="M18 13q9-9 17-6-7 9-17 6zM11 22q-9-6-9-12 8 2 9 12z" fill="#7fae5a"/>
    </>
  ),
  nengajo: (
    <>
      <path d="M7 4h26v33H7z" fill="#fff"/>
      <path d="M19 7h4v4h-4z" fill="none" stroke="#d8655c"/>
      <path d="M24 7h4v4h-4z" fill="none" stroke="#d8655c"/>
      <circle cx="20" cy="24" r="8" fill="#d8655c"/>
      <path d="M11 34q9-9 18 0z" fill="#5b6a85"/>
      <path d="M11 8h4M11 12h2" fill="none"/>
    </>
  ),
  fude: (
    <>
      <path d="M24 3l6 4-10 18-6-4z" fill="#b98f6e"/>
      <path d="M14 21l6 4c-1 7-7 11-14 12 4-4 2-11 8-16z" fill="#23232b"/>
      <path d="M16 19l6 4" fill="none"/>
      <path d="M23 34q6 3 13-2" fill="none"/>
    </>
  ),
  hitsuji: (
    <>
      <circle cx="11" cy="20" r="6.5" fill="#fff"/>
      <circle cx="17" cy="13" r="6.5" fill="#fff"/>
      <circle cx="26" cy="14" r="6.5" fill="#fff"/>
      <circle cx="31" cy="22" r="6.5" fill="#fff"/>
      <circle cx="26" cy="29" r="6.5" fill="#fff"/>
      <circle cx="15" cy="29" r="6.5" fill="#fff"/>
      <circle cx="20" cy="21" r="6.5" fill="#fff"/>
      <path d="M12 21c0-6 16-6 16 0 0 8-4 12-8 12s-8-4-8-12z" fill="#f6d9a8"/>
      <path d="M13 19c-9-2-10 5-4 7M27 19c9-2 10 5 4 7" fill="#b98f6e"/>
      <path d="M16 23v.5M24 23v.5M18 28q2 1.5 4 0" fill="none"/>
      <path d="M15 36v2M25 36v2" fill="none"/>
    </>
  ),
  eventail: (
    <>
      <path d="M20 33L3 16q17-18 34 0z" fill="#fff"/>
      <circle cx="20" cy="14" r="5" fill="#d8655c"/>
      <path d="M20 33L9 11M20 33L20 7M20 33l11-22" fill="none"/>
      <circle cx="20" cy="34" r="3" fill="#f5cf5a"/>
    </>
  ),
  mame: (
    <>
      <ellipse cx="13" cy="14" rx="8" ry="5.5" transform="rotate(-30 13 14)" fill="#f6d9a8" />
      <ellipse cx="27" cy="13" rx="8" ry="5.5" transform="rotate(25 27 13)" fill="#f6d9a8" />
      <ellipse cx="20" cy="27" rx="8" ry="5.5" transform="rotate(-70 20 27)" fill="#f6d9a8" />
      <path d="M9 17q3-3 6-3M24 11q4 0 6 3M18 23q2 4 4 8" fill="none" />
      <ellipse cx="33" cy="31" rx="5" ry="3.4" transform="rotate(-20 33 31)" fill="#f6d9a8" />
    </>
  ),
  oni: (
    <>
      <path d="M8 14L5 2l10 6z" fill="#f5cf5a" />
      <path d="M32 14l3-12-10 6z" fill="#f5cf5a" />
      <circle cx="20" cy="23" r="13" fill="#d8655c" />
      <path d="M9 17q4-4 9-1M22 16q5-3 9 1" fill="none" />
      <circle cx="14.5" cy="21" r="2.6" fill="#fff" />
      <circle cx="25.5" cy="21" r="2.6" fill="#fff" />
      <circle cx="14.5" cy="21" r="0.9" fill="#23232b" />
      <circle cx="25.5" cy="21" r="0.9" fill="#23232b" />
      <path d="M11 28q9 7 18 0-2 6-9 6t-9-6z" fill="#fff" />
    </>
  ),
  masu: (
    <>
      <path d="M5 18h30l-4 19H9z" fill="#d9b98a" />
      <path d="M5 18h30v4H5z" fill="#b98f6e" />
      <path d="M10 27h20M11 32h18" fill="none" />
      <ellipse cx="14" cy="14" rx="5" ry="3.4" transform="rotate(-15 14 14)" fill="#f6d9a8" />
      <ellipse cx="21" cy="12" rx="5" ry="3.4" transform="rotate(15 21 12)" fill="#f6d9a8" />
      <ellipse cx="27" cy="14.5" rx="5" ry="3.4" transform="rotate(-35 27 14.5)" fill="#f6d9a8" />
      <ellipse cx="20" cy="16" rx="5" ry="3" transform="rotate(75 20 16)" fill="#f6d9a8" />
    </>
  ),
  ehomaki: (
    <>
      <path d="M8 12h24v18H8z" fill="#3f4a3f" />
      <ellipse cx="8" cy="21" rx="4.5" ry="9" transform="rotate(0 8 21)" fill="#fff" />
      <ellipse cx="32" cy="21" rx="4.5" ry="9" transform="rotate(0 32 21)" fill="#fff" />
      <circle cx="7" cy="19" r="1.5" fill="#d8655c" />
      <circle cx="9" cy="23" r="1.5" fill="#f5cf5a" />
      <circle cx="7" cy="24" r="1.2" fill="#7fae5a" />
      <path d="M15 12v18M25 12v18" fill="none" />
      <path d="M14.5 11h1v20h-1zM24.5 11h1v20h-1z" fill="#d8655c" />
    </>
  ),
  iwashi: (
    <>
      <path d="M3 21q9-10 22-4l11-8v22l-11-8q-13 7-22-2z" fill="#a9c6e8" />
      <circle cx="9" cy="19" r="1.5" fill="#23232b" />
      <path d="M13 14q3 7 0 14M17 18h9M17 23h8M27 17l5-3M27 25l5 3" fill="none" />
    </>
  ),
  umeeda: (
    <>
      <path d="M3 35q13-2 19-12T37 5" fill="none" strokeWidth="2.6" />
      <path d="M14 31q3-6 9-6" fill="none" />
      <circle cx="10.999982552275759" cy="23.250000000032045" r="3.75" fill="#f4b8c4" />
      <circle cx="15.51745865709642" cy="26.531985258444383" r="3.75" fill="#f4b8c4" />
      <circle cx="13.792278897094702" cy="31.8426135065655" r="3.75" fill="#f4b8c4" />
      <circle cx="8.20846144800523" cy="31.84315137780532" r="3.75" fill="#f4b8c4" />
      <circle cx="6.482258608429153" cy="26.532855590309012" r="3.75" fill="#f4b8c4" />
      <circle cx="11" cy="28" r="2.5" fill="#f5cf5a" />
      <circle cx="24.99998045854885" cy="12.680000000035891" r="4.199999999999999" fill="#f4b8c4" />
      <circle cx="30.05955369594799" cy="16.35582348945771" r="4.199999999999999" fill="#f4b8c4" />
      <circle cx="28.127352364746066" cy="22.30372712735336" r="4.199999999999999" fill="#f4b8c4" />
      <circle cx="21.873476821765856" cy="22.30432954314196" r="4.199999999999999" fill="#f4b8c4" />
      <circle cx="19.940129641440652" cy="16.356798261146096" r="4.199999999999999" fill="#f4b8c4" />
      <circle cx="25" cy="18" r="2.8" fill="#f5cf5a" />
      <circle cx="31.99998534391164" cy="3.010000000026918" r="3.1500000000000004" fill="#f4b8c4" />
      <circle cx="35.794665271960994" cy="5.766867617093281" r="3.1500000000000004" fill="#f4b8c4" />
      <circle cx="34.34551427355955" cy="10.227795345515018" r="3.1500000000000004" fill="#f4b8c4" />
      <circle cx="29.655107616324393" cy="10.228247157356469" r="3.1500000000000004" fill="#f4b8c4" />
      <circle cx="28.20509723108049" cy="5.767598695859571" r="3.1500000000000004" fill="#f4b8c4" />
      <circle cx="32" cy="7" r="2.1" fill="#f5cf5a" />
      <circle cx="5" cy="31" r="1.8" fill="#f4b8c4" />
      <circle cx="18" cy="15" r="1.6" fill="#f4b8c4" />
    </>
  ),
  uguisu: (
    <>
      <path d="M5 22c1-9 8-13 15-12 7 0 12 5 13 12l5 5-9-1c-2 7-8 10-14 8-6-1-10-6-10-12z" fill="#a8b560" />
      <path d="M5 17L1 19l5 3z" fill="#f5cf5a" />
      <circle cx="11" cy="16" r="1.4" fill="#23232b" />
      <path d="M10 26q9 6 17 0-2 6-9 6-5-1-8-6z" fill="#f6d9a8" />
      <path d="M11 37h18M17 33v4M23 33v4" fill="none" />
    </>
  ),
  chocolat: (
    <>
      <path d="M8 5h24v26H8z" fill="#8b5a3c" />
      <path d="M20 5v26M8 13h24M8 22h24" fill="none" />
      <path d="M8 28h24l-2 8H10z" fill="#d8d8dc" />
      <path d="M8 28h24v3H8z" fill="#d8655c" />
    </>
  ),
  coeur: (
    <>
      <path d="M20 36C3 24 3 11 11 7c5-2 8 1 9 5 1-4 4-7 9-5 8 4 8 17-9 29z" fill="#d8655c" />
      <path d="M10 12q2-3 5-3" fill="none" />
    </>
  ),
  lettre: (
    <>
      <path d="M4 10h32v24H4z" fill="#fff" />
      <path d="M4 10l16 13 16-13M4 34l11-12M36 34L25 22" fill="none" />
      <path d="M20 31c-6-4-6-8-3-9 2 0 3 1 3 2 0-1 1-2 3-2 3 1 3 5-3 9z" fill="#d8655c" />
    </>
  ),
  kamakura: (
    <>
      <path d="M3 34c0-18 8-26 17-26s17 8 17 26z" fill="#fff" />
      <path d="M8 24h24M12 15h16M20 8v7M13 24v10M27 24v10M20 15v9" fill="none" />
      <path d="M15 34v-6q5-6 10 0v6z" fill="#5b6a85" />
      <circle cx="30" cy="8" r="2.2" fill="#f5cf5a" />
    </>
  ),
  saru: (
    <>
      <path d="M7 22c0-9 8-14 13-14s13 5 13 14c0 7-6 11-13 11S7 29 7 22z" fill="#b98f6e" />
      <path d="M11 21c0-4 4-6 9-6s9 2 9 6-4 9-9 9-9-5-9-9z" fill="#f0a8a0" />
      <path d="M15 21q1-1 2 0M23 21q1-1 2 0M18 27q2 1 4 0" fill="none" />
      <path d="M12 9h16v4H12z" fill="#fff" />
      <path d="M2 31q4-3 9 0t9 0 9 0 9 0v7H2z" fill="#a9c6e8" />
      <path d="M15 5c-2-2 2-3 0-5M23 5c-2-2 2-3 0-5" fill="none" />
    </>
  ),
  yuzu: (
    <>
      <circle cx="20" cy="23" r="13" fill="#f5cf5a" />
      <path d="M20 10c1-6 8-7 11-4-4 5-8 6-11 4z" fill="#7fae5a" />
      <path d="M13 21v.5M25 27v.5M27 18v.5M14 29v.5M21 21v.5" fill="none" />
    </>
  ),
  tsurara: (
    <>
      <path d="M2 6h36v8H2z" fill="#b98f6e" />
      <path d="M5 14h7l-3.5 20z" fill="#a9c6e8" />
      <path d="M15 14h9l-4.5 24z" fill="#a9c6e8" />
      <path d="M27 14h8l-4 15z" fill="#a9c6e8" />
      <path d="M8 18v6M19 19v8M30 18v4" fill="none" />
    </>
  ),
  yutanpo: (
    <>
      <path d="M25 3h7l-2 7h-5z" fill="#fff" />
      <path d="M11 9h19c4 1 6 4 6 8v14c0 4-3 6-6 6H11c-3 0-6-2-6-6V17c0-4 2-7 6-8z" fill="#d8655c" />
      <path d="M9 15h24M9 21h25M9 27h25" fill="none" />
    </>
  ),
  ichigo: (
    <>
      <path d="M20 36C8 30 5 19 9 14c4-3 8-1 11-1s7-2 11 1c4 5 1 16-11 22z" fill="#d8655c" />
      <path d="M11 14l4-6 5 4 5-4 4 6q-9 4-18 0z" fill="#7fae5a" />
      <path d="M20 12V5M14 20v.5M20 22v.5M26 20v.5M17 27v.5M23 27v.5M20 31v.5" fill="none" />
    </>
  ),
  daikon: (
    <>
      <path d="M14 14c0-5 12-5 12 0v14c0 6-2 10-6 10s-6-4-6-10z" fill="#fff" />
      <path d="M20 14C13 9 11 6 13 1c5 2 7 6 7 13zM20 14c4-5 9-8 14-8-1 5-6 9-14 8z" fill="#7fae5a" />
      <path d="M16 21h3M21 27h3" fill="none" />
    </>
  ),
  kitsune: (
    <>
      <path d="M5 5l10 7h10l10-7v16c0 10-7 15-15 15S5 31 5 21z" fill="#f2a33a" />
      <path d="M5 23q15 7 30 0-3 12-15 12T5 23z" fill="#fff" />
      <path d="M11 19q2-2 4 0M25 19q2-2 4 0" fill="none" />
      <circle cx="20" cy="27" r="2.3" fill="#23232b" />
    </>
  ),
  inari: (
    <>
      <path d="M3 30c0-10 6-18 17-18s17 8 17 18q-17 6-34 0z" fill="#c98a3a" />
      <path d="M9 17q11-9 22 0-11 6-22 0z" fill="#fff" />
      <path d="M14 16v.5M20 15v.5M26 16v.5M17 19v.5M23 19v.5M11 29q9 3 18 0" fill="none" />
    </>
  ),
  wagasa: (
    <>
      <path d="M3 20C5 7 35 7 37 20q-5-3-8 0-4-4-9 0-4-4-8 0-5-3-9 0z" fill="#d8655c" />
      <path d="M20 7v26M20 9q-9 3-13 11M20 9q9 3 13 11" fill="none" />
      <path d="M20 33q0 5 5 4" fill="none" />
      <circle cx="32" cy="30" r="1.6" fill="#fff" />
      <circle cx="7" cy="28" r="1.6" fill="#fff" />
    </>
  ),
  fukinoto: (
    <>
      <path d="M20 35c-11 0-15-6-15-12 0-7 9-14 15-18 6 4 15 11 15 18 0 6-4 12-15 12z" fill="#9bc277" />
      <path d="M20 5v10M9 23q11 9 22 0M12 30q8 5 16 0" fill="none" />
      <path d="M2 35q9-5 18 0t18 0v3H2z" fill="#fff" />
    </>
  ),
  shimaenaga: (
    <>
      <circle cx="20" cy="22" r="14" fill="#fff" />
      <path d="M8 20q12-16 24 0q-12-4-24 0z" fill="#d6cdc0" />
      <circle cx="14.5" cy="21.5" r="1.1" fill="#23232b" />
      <circle cx="25.5" cy="21.5" r="1.1" fill="#23232b" />
      <path d="M18.5 24.5l1.5-1.5 1.5 1.5-1.5 1.5z" fill="#f5cf5a" />
      <circle cx="11" cy="26" r="2.2" fill="#f4b8c4" />
      <circle cx="29" cy="26" r="2.2" fill="#f4b8c4" />
      <path d="M16 36v2M24 36v2" fill="none" />
    </>
  ),
  chawan: (
    <>
      <path d="M4 17h32c0 14-6 20-16 20S4 31 4 17z" fill="#f6d9a8" />
      <ellipse cx="20" cy="17" rx="16" ry="5" transform="rotate(0 20 17)" fill="#7fae5a" />
      <path d="M12 17q4 2 8 0t8 0" fill="none" />
      <path d="M13 36h14v2H13z" fill="#b98f6e" />
      <path d="M15 9c-2-2 2-3 0-6M23 9c-2-2 2-3 0-6" fill="none" />
    </>
  ),
  me: (
    <>
      <path d="M5 36q15-11 30 0z" fill="#b98f6e" />
      <path d="M20 31V18" fill="none" />
      <path d="M20 20c-9 1-13-5-13-11 8-1 13 4 13 11z" fill="#7fae5a" />
      <path d="M20 18c1-9 7-12 14-11 0 8-6 12-14 11z" fill="#9fc7a4" />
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
