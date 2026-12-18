const DAY = 86_400_000

/** All dates are handled as local 'YYYY-MM-DD' strings to avoid TZ drift. */
export const toISODate = (d: Date): string => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const parseISODate = (s: string): Date => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-').map(Number)
    return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1)
  }
  if (s.includes('T')) {
    const parsed = new Date(s)
    if (!Number.isNaN(parsed.getTime())) {
      return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
    }
  }
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1)
}

export const today = (): string => toISODate(new Date())

export const addDays = (iso: string, n: number): string => {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

export const nightsBetween = (start: string, end: string): number =>
  Math.max(0, Math.round((parseISODate(end).getTime() - parseISODate(start).getTime()) / DAY))

export const isBefore = (a: string, b: string): boolean => a < b

export const isBetween = (d: string, start: string, end: string): boolean => d > start && d < end

/** Range [start, end) overlaps any booked range? */
export const overlaps = (start: string, end: string, ranges: { start: string; end: string }[]): boolean =>
  ranges.some((r) => start < r.end && end > r.start)

const fmtShort = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' })
const fmtLong = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
const fmtMonth = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })
const fmtWeekday = new Intl.DateTimeFormat('tr-TR', { weekday: 'short' })

export const formatShort = (iso: string): string => fmtShort.format(parseISODate(iso))
export const formatLong = (iso: string): string => fmtLong.format(parseISODate(iso))
export const formatMonth = (d: Date): string => fmtMonth.format(d)
export const formatMonthYear = (iso: string): string => fmtMonth.format(parseISODate(iso))
export const weekdayLabels = (): string[] =>
  // 2024-01-01 is a Monday
  Array.from({ length: 7 }, (_, i) => fmtWeekday.format(new Date(2024, 0, 1 + i)).slice(0, 2))

export const formatRange = (start: string | null, end: string | null): string => {
  if (!start) return ''
  if (!end) return formatShort(start)
  const s = parseISODate(start)
  const e = parseISODate(end)
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    return `${s.getDate()}–${fmtShort.format(e)}`
  }
  return `${formatShort(start)} – ${formatShort(end)}`
}

/** Monday-first calendar grid for a month (nulls = padding). */
export const monthGrid = (year: number, month: number): (string | null)[] => {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  const cells: (string | null)[] = Array.from({ length: offset }, () => null)
  for (let d = 1; d <= days; d++) cells.push(toISODate(new Date(year, month, d)))
  return cells
}

export const relativeTime = (iso: string): string => {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.round(diff / 60_000)
  if (min < 1) return 'şimdi'
  if (min < 60) return `${min} dk önce`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} sa önce`
  const d = Math.round(h / 24)
  if (d < 30) return `${d} gün önce`
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' }).format(new Date(iso))
}
