/**
 * Yalnızca uygulama içi görece yolları kabul eder; protokol-görece (`//...`) veya
 * ters eğik çizgiyle başlayan (`/\...`) açık yönlendirmeleri `'/'` ile değiştirir.
 */
export function safeRedirect(raw: unknown): string {
  const value = Array.isArray(raw) ? raw[0] : raw
  if (typeof value !== 'string') return '/'
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/'
  return value
}
