import { describe, expect, it } from 'vitest'
import type { Host, Listing } from '#shared/types'
import { overlaps } from '#shared/utils/date'
import { filterListings, normalize, priceHistogram } from '#shared/utils/filter'

function makeListing(overrides: Partial<Listing> = {}): Listing {
  return {
    id: 'l1',
    title: 'Boğaz Manzaralı Daire',
    subtitle: 'Merkezi konum',
    description: 'Test açıklaması',
    city: 'İstanbul',
    country: 'Türkiye',
    coords: { lat: 41.01, lng: 28.97 },
    categories: ['design'],
    propertyType: 'apartment',
    placeType: 'entire',
    images: ['/placeholder.svg'],
    pricePerNight: 3000,
    cleaningFee: 500,
    serviceFeeRate: 0.14,
    currency: 'TRY',
    rating: 4.8,
    reviewsCount: 20,
    ratingBreakdown: {
      cleanliness: 4.8,
      accuracy: 4.8,
      checkIn: 4.8,
      communication: 4.8,
      location: 4.8,
      value: 4.8,
    },
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 1,
    amenities: ['wifi', 'kitchen'],
    hostId: 'h1',
    isGuestFavorite: false,
    instantBook: true,
    minNights: 1,
    distanceKm: 5,
    bookedRanges: [],
    houseRules: [],
    cancellationPolicy: 'flexible',
    ...overrides,
  }
}

const hosts: Record<string, Host> = {
  h1: {
    id: 'h1',
    name: 'Elif',
    avatar: '/placeholder.svg',
    joinedYear: 2020,
    isSuperhost: true,
    responseRate: 98,
    responseTime: 'bir saat içinde',
    languages: ['Türkçe'],
    bio: 'Süper ev sahibi',
    reviewsCount: 100,
    rating: 4.95,
    yearsHosting: 6,
    livesIn: 'İstanbul',
  },
  h2: {
    id: 'h2',
    name: 'Mert',
    avatar: '/placeholder.svg',
    joinedYear: 2022,
    isSuperhost: false,
    responseRate: 92,
    responseTime: 'bir gün içinde',
    languages: ['Türkçe'],
    bio: 'Ev sahibi',
    reviewsCount: 25,
    rating: 4.7,
    yearsHosting: 4,
    livesIn: 'Isparta',
  },
}

const getHost = (id: string): Host | undefined => hosts[id]

describe('filter & date overlap utils', () => {
  describe('tarih çakışması sınırı (overlaps & filterListings)', () => {
    const booked = [{ start: '2026-08-10', end: '2026-08-15' }]
    const listing = makeListing({ id: 'l-booked', bookedRanges: booked })

    it('çıkış günü = dolu giriş günü olduğunda çakışmaz', () => {
      expect(overlaps('2026-08-05', '2026-08-10', booked)).toBe(false)
      const res = filterListings(
        [listing],
        { checkIn: '2026-08-05', checkOut: '2026-08-10' },
        getHost,
      )
      expect(res.map((l) => l.id)).toEqual(['l-booked'])
    })

    it('giriş günü = dolu çıkış günü olduğunda çakışmaz', () => {
      expect(overlaps('2026-08-15', '2026-08-20', booked)).toBe(false)
      const res = filterListings(
        [listing],
        { checkIn: '2026-08-15', checkOut: '2026-08-20' },
        getHost,
      )
      expect(res.map((l) => l.id)).toEqual(['l-booked'])
    })

    it('1 gün bile örtüşen, kapsayan veya içeride kalan aralıklar çakışır', () => {
      expect(overlaps('2026-08-05', '2026-08-11', booked)).toBe(true)
      expect(overlaps('2026-08-14', '2026-08-20', booked)).toBe(true)
      expect(overlaps('2026-08-08', '2026-08-18', booked)).toBe(true)
      expect(overlaps('2026-08-11', '2026-08-14', booked)).toBe(true)
      expect(overlaps('2026-08-10', '2026-08-15', booked)).toBe(true)

      const res = filterListings(
        [listing],
        { checkIn: '2026-08-14', checkOut: '2026-08-18' },
        getHost,
      )
      expect(res).toHaveLength(0)
    })
  })

  describe('Türkçe büyük/küçük harf normalizasyonu (İstanbul, ısparta)', () => {
    const istanbul = makeListing({
      id: 'l-ist',
      city: 'İstanbul',
      title: 'İstanbul Boğaz Dairesi',
    })
    const isparta = makeListing({
      id: 'l-isp',
      city: 'Isparta',
      title: 'Isparta Gül Bahçesi Evi',
      hostId: 'h2',
    })

    it('normalize Türkçe İ/i ve I/ı ayrımını korur', () => {
      expect(normalize('İstanbul')).toBe('istanbul')
      expect(normalize('İSTANBUL')).toBe('istanbul')
      expect(normalize('ISPARTA')).toBe('ısparta')
      expect(normalize('  ısparta  ')).toBe('ısparta')
    })

    it('İstanbul ilanı istanbul ve İSTANBUL sorgularıyla eşleşir, ıstanbul ile eşleşmez', () => {
      const list = [istanbul, isparta]
      expect(filterListings(list, { location: 'istanbul' }, getHost).map((l) => l.id)).toEqual([
        'l-ist',
      ])
      expect(filterListings(list, { location: 'İSTANBUL' }, getHost).map((l) => l.id)).toEqual([
        'l-ist',
      ])
      expect(filterListings(list, { location: 'ıstanbul' }, getHost)).toHaveLength(0)
    })

    it('Isparta ilanı ısparta ve ISPARTA sorgularıyla eşleşir, isparta ile eşleşmez', () => {
      const list = [istanbul, isparta]
      expect(filterListings(list, { location: 'ısparta' }, getHost).map((l) => l.id)).toEqual([
        'l-isp',
      ])
      expect(filterListings(list, { location: 'ISPARTA' }, getHost).map((l) => l.id)).toEqual([
        'l-isp',
      ])
      expect(filterListings(list, { location: 'isparta' }, getHost)).toHaveLength(0)
    })

    it('Yakındaki yerler özel konumu tüm ilanları döndürür', () => {
      const res = filterListings([istanbul, isparta], { location: 'Yakındaki yerler' }, getHost)
      expect(res).toHaveLength(2)
    })
  })

  describe('filtre kombinasyonları, sıralama ve histogram', () => {
    const a = makeListing({
      id: 'a',
      pricePerNight: 2000,
      rating: 4.5,
      maxGuests: 2,
      amenities: ['wifi', 'pets'],
      hostId: 'h1',
    })
    const b = makeListing({
      id: 'b',
      pricePerNight: 5000,
      rating: 4.9,
      maxGuests: 6,
      amenities: ['wifi', 'kitchen', 'pool'],
      hostId: 'h2',
    })

    it('misafir, evcil hayvan, süper ev sahibi ve sıralama kurallarını uygular', () => {
      expect(
        filterListings(
          [a, b],
          { guests: { adults: 2, children: 0, infants: 2, pets: 1 } },
          getHost,
        ).map((l) => l.id),
      ).toEqual(['a'])

      expect(
        filterListings([a, b], { filters: { superhost: true } }, getHost).map((l) => l.id),
      ).toEqual(['a'])

      expect(filterListings([a, b], { sort: 'price-desc' }, getHost).map((l) => l.id)).toEqual([
        'b',
        'a',
      ])
      expect(filterListings([a, b], { sort: 'rating' }, getHost).map((l) => l.id)).toEqual([
        'b',
        'a',
      ])
    })

    it('priceHistogram toplam ilan sayısını bölmelere dağıtır', () => {
      const hist = priceHistogram([a, b], 10)
      expect(hist.min).toBe(2000)
      expect(hist.max).toBe(5000)
      expect(hist.counts).toHaveLength(10)
      expect(hist.counts.reduce((sum, n) => sum + n, 0)).toBe(2)
    })
  })
})
