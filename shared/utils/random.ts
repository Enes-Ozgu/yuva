/** Deterministic PRNG (mulberry32) — mock data is stable across reloads. */
export function createRng(seed: number) {
  let a = seed >>> 0
  const next = (): number => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (min: number, max: number): number => Math.floor(next() * (max - min + 1)) + min
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)] as T
  const sample = <T>(arr: readonly T[], n: number): T[] => {
    const copy = [...arr]
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1))
      ;[copy[i], copy[j]] = [copy[j] as T, copy[i] as T]
    }
    return copy.slice(0, n)
  }
  const float = (min: number, max: number, digits = 2): number =>
    Number((next() * (max - min) + min).toFixed(digits))
  const bool = (p = 0.5): boolean => next() < p
  return { next, int, pick, sample, float, bool }
}

export const uid = (prefix = 'id'): string =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

export const confirmationCode = (): string =>
  Array.from({ length: 10 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('')
