import { describe, expect, it } from 'vitest'
import { formatMonthYear, parseISODate, toISODate } from '#shared/utils/date'

const fmtMonth = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })

describe('parseISODate ve formatMonthYear', () => {
  describe('parseISODate', () => {
    it('YYYY-MM-DD biçimini yerel gece yarısı olarak ayrıştırır', () => {
      const d = parseISODate('2026-12-18')
      expect(d.getFullYear()).toBe(2026)
      expect(d.getMonth()).toBe(11)
      expect(d.getDate()).toBe(18)
      expect(d.getHours()).toBe(0)
      expect(d.getMinutes()).toBe(0)
      expect(d.getSeconds()).toBe(0)
      expect(d.getMilliseconds()).toBe(0)
    })

    it('saatli ISO değerini yerel takvim gününe çevirir', () => {
      const iso = '2026-12-18T15:37:00.274Z'
      const expected = new Date(iso)
      const parsed = parseISODate(iso)

      expect(Number.isNaN(parsed.getTime())).toBe(false)
      expect(parsed.getFullYear()).toBe(expected.getFullYear())
      expect(parsed.getMonth()).toBe(expected.getMonth())
      expect(parsed.getDate()).toBe(expected.getDate())
      expect(parsed.getHours()).toBe(0)
      expect(parsed.getMinutes()).toBe(0)
      expect(parsed.getSeconds()).toBe(0)
      expect(parsed.getMilliseconds()).toBe(0)
    })

    it('gece yarısına yakın saatli ISO değerlerinde yerel takvim gününü korur', () => {
      const beforeMidnightLocal = new Date(2026, 11, 18, 23, 59, 59).toISOString()
      const afterMidnightLocal = new Date(2026, 11, 19, 0, 0, 1).toISOString()

      expect(toISODate(parseISODate(beforeMidnightLocal))).toBe('2026-12-18')
      expect(toISODate(parseISODate(afterMidnightLocal))).toBe('2026-12-19')

      for (const utcNearMidnight of ['2026-12-31T23:30:00.000Z', '2026-01-01T00:30:00.000Z']) {
        const expected = new Date(utcNearMidnight)
        const parsed = parseISODate(utcNearMidnight)
        expect(parsed.getFullYear()).toBe(expected.getFullYear())
        expect(parsed.getMonth()).toBe(expected.getMonth())
        expect(parsed.getDate()).toBe(expected.getDate())
      }
    })
  })

  describe('formatMonthYear', () => {
    it('saatsiz YYYY-MM-DD değerini ay ve yıl olarak biçimlendirir', () => {
      expect(formatMonthYear('2026-12-18')).toBe(fmtMonth.format(new Date(2026, 11, 18)))
      expect(formatMonthYear('2026-01-05')).toBe(fmtMonth.format(new Date(2026, 0, 5)))
    })

    it('saatli ISO değerini hata vermeden yerel ay ve yıl olarak biçimlendirir', () => {
      const iso = '2026-12-18T15:37:00.274Z'
      const expectedDate = new Date(iso)
      expect(formatMonthYear(iso)).toBe(fmtMonth.format(expectedDate))
    })

    it('gece yarısına yakın saatli ISO değerlerini yerel güne göre biçimlendirir', () => {
      const endOfYearLocal = new Date(2026, 11, 31, 23, 59, 0).toISOString()
      const startOfYearLocal = new Date(2027, 0, 1, 0, 1, 0).toISOString()

      expect(formatMonthYear(endOfYearLocal)).toBe(fmtMonth.format(new Date(2026, 11, 31)))
      expect(formatMonthYear(startOfYearLocal)).toBe(fmtMonth.format(new Date(2027, 0, 1)))

      const utcNearMidnight = '2026-12-31T23:30:00.000Z'
      expect(formatMonthYear(utcNearMidnight)).toBe(fmtMonth.format(new Date(utcNearMidnight)))
    })
  })
})
