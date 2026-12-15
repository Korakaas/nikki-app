import {
  listEntries,
  loadAchievementStore,
  loadAnki,
  loadBackupInfo,
  loadConj,
  loadPhrases,
  loadQuizHistory,
  loadReviews,
  loadSeanceLog,
  loadEntryRewards,
  loadCap,
  saveAchievementStore,
  saveAnki,
  saveBackupInfo,
  saveConj,
  saveEntry,
  savePhrases,
  saveQuizHistory,
  saveReviews,
  saveSeanceLog,
  saveEntryRewards,
  saveCap,
  todayId,
} from './db'
import type { QuizHistory } from './quiz'
import { mergePhrases, normalizePhrases, type SavedPhrase } from './phrases'
import { mergeConj, normalizeConj, type ConjState } from './conj/srs'
import { mergeLog, normalizeLog, type SeanceLog } from './seanceReward'
import { mergeCap, normalizeCap, type Cap } from './cap'
import type { AnkiLibrary, Entry, Settings, WeeklyReview } from './types'

export const BACKUP_EVENT = 'nikki-backup'
const DAY = 86_400_000
/** Au bout de combien de jours sans sauvegarde on le rappelle. */
export const REMINDER_DAYS = 7

export interface BackupFile {
  version: 2
  exportedAt: number
  entries: Entry[]
  /** Cartes Anki importées. */
  anki?: AnkiLibrary | null
  /** Réglages, sans la clé API (elle ne quitte jamais le téléphone). */
  settings?: Omit<Settings, 'apiKey'>
  /** Bilans de la semaine. */
  reviews?: WeeklyReview[]
  /** Résultats du mini-quiz d'erreurs. */
  quiz?: QuizHistory
  /** Entraînement à la conjugaison. */
  conj?: ConjState
  /** Banque d'expressions (S4.4). Absente des anciennes sauvegardes. */
  phrases?: SavedPhrase[]
  /** Jours de séance et autocollants (S7.9). Absents des anciennes sauvegardes. */
  seanceDays?: SeanceLog
  /** Autocollants gagnés avec les entrées (S7.10). Absents des anciennes sauvegardes. */
  entryRewards?: SeanceLog
  /** Le cap de la semaine (S7.5) : son type et son nombre. Absent des anciennes sauvegardes. */
  cap?: Cap | null
}

export async function buildBackup(settings: Settings): Promise<BackupFile> {
  const { apiKey: _apiKey, ...rest } = settings
  return {
    version: 2,
    exportedAt: Date.now(),
    entries: await listEntries(),
    anki: await loadAnki().catch(() => null),
    settings: rest,
    reviews: await loadReviews().catch(() => []),
    quiz: await loadQuizHistory().catch(() => ({})),
    conj: await loadConj().catch(() => undefined),
    phrases: await loadPhrases().catch(() => []),
    seanceDays: await loadSeanceLog().catch(() => ({})),
    entryRewards: await loadEntryRewards().catch(() => ({})),
    cap: await loadCap().catch(() => null),
  }
}

function backupName(): string {
  return `nikki-sauvegarde-${todayId()}.json`
}

async function markDone(): Promise<void> {
  const info = await loadBackupInfo()
  await saveBackupInfo({ ...info, lastAt: Date.now(), snoozedUntil: undefined })
  window.dispatchEvent(new Event(BACKUP_EVENT))
}

export type ExportResult = 'shared' | 'downloaded' | 'cancelled'

/** Le téléphone sait-il ouvrir sa feuille de partage avec un fichier ? */
export function canShareFile(): boolean {
  try {
    const probe = new File(['{}'], 'x.json', { type: 'application/json' })
    return typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [probe] })
  } catch {
    return false
  }
}

/**
 * Exporte le journal. `share` ouvre la feuille de partage d'Android (Drive, Gmail, Fichiers…) :
 * un geste suffit pour mettre la sauvegarde hors du téléphone. Sinon on télécharge le fichier.
 */
export async function exportBackup(settings: Settings, share: boolean): Promise<ExportResult> {
  const backup = await buildBackup(settings)
  const json = JSON.stringify(backup)
  const type = 'application/json'
  if (share && canShareFile()) {
    const file = new File([json], backupName(), { type })
    try {
      await navigator.share({ files: [file], title: 'Sauvegarde du journal' })
      await markDone()
      return 'shared'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled'
      // Partage impossible : on retombe sur le téléchargement.
    }
  }
  const url = URL.createObjectURL(new Blob([json], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = backupName()
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  await markDone()
  return 'downloaded'
}

export interface ImportResult {
  imported: number
  anki: boolean
  settings?: Omit<Settings, 'apiKey'>
}

/** Fusionne un fichier de sauvegarde : la version la plus récente de chaque jour l'emporte. */
export async function importBackup(text: string, restoreAnki: boolean): Promise<ImportResult> {
  const data = JSON.parse(text) as Partial<BackupFile>
  if (!Array.isArray(data.entries)) throw new Error('format')
  // Après une restauration, les succès mérités par les données restaurées sont attribués sans célébration.
  const silenceAchievements = async () =>
    saveAchievementStore({ ...(await loadAchievementStore().catch(() => ({ unlocked: {}, seeded: false }))), seeded: false }).catch(
      () => undefined,
    )
  const rewards = normalizeLog(data.entryRewards)
  if (Object.keys(rewards).length > 0) await saveEntryRewards(mergeLog(await loadEntryRewards(), rewards))
  // Le cap déjà choisi sur ce téléphone reste ; sinon on prend celui de la sauvegarde (S7.5).
  const cap = mergeCap(await loadCap().catch(() => null), normalizeCap(data.cap))
  if (cap) await saveCap(cap)
  await silenceAchievements()
  const existing = new Map((await listEntries()).map((e) => [e.id, e]))
  let imported = 0
  for (const entry of data.entries) {
    if (typeof entry?.id !== 'string' || typeof entry.text !== 'string') continue
    const current = existing.get(entry.id)
    if (!current || current.updatedAt < entry.updatedAt) {
      await saveEntry(entry)
      imported++
    }
  }
  let anki = false
  if (restoreAnki && data.anki && Array.isArray(data.anki.decks)) {
    await saveAnki(data.anki)
    anki = true
  }
  // Bilans : on garde l'union des deux listes. Quiz : le résultat le plus récent de chaque erreur.
  if (Array.isArray(data.reviews) && data.reviews.length > 0) {
    const mine = await loadReviews().catch(() => [])
    const byTime = new Map<number, WeeklyReview>()
    for (const r of [...mine, ...data.reviews]) {
      if (r && typeof r.createdAt === 'number' && r.focus) byTime.set(r.createdAt, r)
    }
    await saveReviews([...byTime.values()].sort((a, b) => b.createdAt - a.createdAt))
  }
  if (data.quiz && typeof data.quiz === 'object') {
    const merged: QuizHistory = { ...(await loadQuizHistory().catch(() => ({}))) }
    for (const [key, value] of Object.entries(data.quiz)) {
      if (!merged[key] || merged[key].last < value.last) merged[key] = value
    }
    await saveQuizHistory(merged)
  }
  if (data.conj && typeof data.conj === 'object') {
    const mine = await loadConj().catch(() => normalizeConj(null))
    await saveConj(mergeConj(mine, normalizeConj(data.conj)))
  }
  const phrases = normalizePhrases(data.phrases)
  if (phrases.length > 0) await savePhrases(mergePhrases(await loadPhrases(), phrases))
  const days = normalizeLog(data.seanceDays)
  if (Object.keys(days).length > 0) await saveSeanceLog(mergeLog(await loadSeanceLog(), days))
  await silenceAchievements()
  return { imported, anki, settings: data.settings }
}

export interface BackupStatus {
  /** Nombre de jours depuis la dernière sauvegarde (ou depuis la première entrée). */
  days: number | null
  never: boolean
  due: boolean
}

/** Faut-il rappeler la sauvegarde ? Pas avant trois entrées écrites. */
export async function backupStatus(now = Date.now()): Promise<BackupStatus> {
  const written = (await listEntries()).filter((e) => e.text.trim() !== '')
  if (written.length === 0) return { days: null, never: true, due: false }
  const info = await loadBackupInfo()
  const baseline = info.lastAt ?? Math.min(...written.map((e) => e.createdAt))
  const days = Math.max(0, Math.floor((now - baseline) / DAY))
  const snoozed = info.snoozedUntil !== undefined && now < info.snoozedUntil
  return {
    days,
    never: info.lastAt === undefined,
    due: written.length >= 3 && days >= REMINDER_DAYS && !snoozed,
  }
}

export async function snoozeReminder(days = 3): Promise<void> {
  const info = await loadBackupInfo()
  await saveBackupInfo({ ...info, snoozedUntil: Date.now() + days * DAY })
  window.dispatchEvent(new Event(BACKUP_EVENT))
}
