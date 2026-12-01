/** Petits choix d'affichage gardés sur ce téléphone (jamais dans une sauvegarde). */
export function readFlag(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : v === '1'
  } catch {
    return fallback
  }
}

export function writeFlag(key: string, value: boolean) {
  try {
    localStorage.setItem(key, value ? '1' : '0')
  } catch {
    /* stockage indisponible : le choix ne sera pas gardé */
  }
}
