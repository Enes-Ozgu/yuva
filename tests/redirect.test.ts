import { describe, expect, it } from 'vitest'
import { safeRedirect } from '~/utils/redirect'

describe('safeRedirect', () => {
  it('geçerli uygulama içi görece yolları kabul eder', () => {
    expect(safeRedirect('/trips')).toBe('/trips')
    expect(safeRedirect('/rooms/123?tab=reviews#top')).toBe('/rooms/123?tab=reviews#top')
    expect(safeRedirect('/')).toBe('/')
  })

  it('protokol-görece, ters eğik çizgili ve harici URL yönlendirmelerini reddeder', () => {
    expect(safeRedirect('//baska')).toBe('/')
    expect(safeRedirect('/\\baska')).toBe('/')
    expect(safeRedirect('https://ornek.com/trips')).toBe('/')
    expect(safeRedirect('http://ornek.com')).toBe('/')
  })

  it('dizi girdilerinde ilk öğeyi doğrular', () => {
    expect(safeRedirect(['/trips', '/account'])).toBe('/trips')
    expect(safeRedirect(['//baska', '/trips'])).toBe('/')
    expect(safeRedirect([])).toBe('/')
  })

  it('boş veya metin dışı değerlerde ana sayfaya döner', () => {
    expect(safeRedirect('')).toBe('/')
    expect(safeRedirect(undefined)).toBe('/')
    expect(safeRedirect(null)).toBe('/')
    expect(safeRedirect(123)).toBe('/')
  })
})
