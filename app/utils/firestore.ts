/** Firestore yardımcı fonksiyonları: düz nesneye dönüştürme ve kullanıcı dostu hata mesajları. */

export function toPlainObject<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function formatFirestoreError(error: unknown, fallback: string): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : ''

  switch (code) {
    case 'permission-denied':
      return 'Bu işlem için yetkiniz yok.'
    case 'unavailable':
    case 'deadline-exceeded':
      return 'Bulut sunucusuna ulaşılamadı; yerel kopya korundu.'
    case 'unauthenticated':
      return 'Devam etmek için oturum açmanız gerekiyor.'
    default:
      return fallback
  }
}

export function readLocalJson<T>(key: string): T | null {
  if (import.meta.server) return null
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function writeLocalJson(key: string, value: unknown): void {
  if (import.meta.server) return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* quota / private mode */
  }
}
