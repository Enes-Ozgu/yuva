import { describe, expect, it } from 'vitest'
import type { Campaign, Listing } from '#shared/types'
import {
  hasCampaignDiscount,
  hasWeeklyDiscount,
  isListingEligibleForCampaign,
  priceBreakdown,
} from '~/utils/pricing'

const baseListing: Listing = {
  id: 'l-test',
  title: 'Bodrum Sahil Evi',
  subtitle: 'Deniz manzaralı',
  description: 'Test ilanı',
  city: 'Bodrum',
  country: 'Türkiye',
  coords: { lat: 37.0344, lng: 27.4305 },
  categories: ['beach', 'pools'],
  propertyType: 'house',
  placeType: 'entire',
  images: ['/placeholder.svg'],
  pricePerNight: 2000,
  cleaningFee: 500,
  serviceFeeRate: 0.14,
  currency: 'TRY',
  rating: 4.9,
  reviewsCount: 42,
  ratingBreakdown: {
    cleanliness: 4.9,
    accuracy: 4.9,
    checkIn: 4.9,
    communication: 4.9,
    location: 4.9,
    value: 4.8,
  },
  maxGuests: 4,
  bedrooms: 2,
  beds: 2,
  baths: 1,
  amenities: ['wifi', 'pool'],
  hostId: 'h1',
  isGuestFavorite: true,
  instantBook: true,
  minNights: 1,
  distanceKm: 10,
  bookedRanges: [],
  houseRules: [],
  cancellationPolicy: 'flexible',
}

const beachCampaign: Campaign = {
  slug: 'ege-erken-rezervasyon',
  title: 'Ege Erken Rezervasyon',
  subtitle: '%15 indirim',
  description: 'Bodrum sahil evlerinde %15 indirim',
  discountRate: 0.15,
  icon: 'Sun',
  category: 'beach',
  cities: ['Bodrum', 'Kaş'],
}

describe('pricing utils', () => {
  describe('gece sayısı ve temel fiyat kırılımı', () => {
    it('3 gecelik konaklamada ara toplam, hizmet bedeli, vergi ve toplamı doğru hesaplar', () => {
      const b = priceBreakdown(baseListing, '2026-07-01', '2026-07-04')
      expect(b).not.toBeNull()
      if (!b) return

      expect(b.nights).toBe(3)
      expect(b.nightly).toBe(2000)
      expect(b.weeklyDiscount).toBe(0)
      expect(b.campaignDiscount).toBe(0)
      expect(b.subtotal).toBe(6000)
      expect(b.cleaningFee).toBe(500)
      expect(b.serviceFee).toBe(910)
      expect(b.taxes).toBe(520)
      expect(b.total).toBe(7930)
      expect(hasWeeklyDiscount(b)).toBe(false)
      expect(hasCampaignDiscount(b)).toBe(false)
    })

    it('ay geçişli tarih aralığında gece sayısını doğru hesaplar', () => {
      const b = priceBreakdown(baseListing, '2026-07-30', '2026-08-02')
      expect(b?.nights).toBe(3)
    })
  })

  describe('haftalık indirim', () => {
    it('6 gecede haftalık indirim uygulamaz', () => {
      const b = priceBreakdown(baseListing, '2026-07-01', '2026-07-07')
      expect(b).not.toBeNull()
      if (!b) return

      expect(b.nights).toBe(6)
      expect(b.weeklyDiscount).toBe(0)
      expect(hasWeeklyDiscount(b)).toBe(false)
    })

    it('7 gece ve üzerinde %10 haftalık indirim uygular', () => {
      const b = priceBreakdown(baseListing, '2026-07-01', '2026-07-08')
      expect(b).not.toBeNull()
      if (!b) return

      expect(b.nights).toBe(7)
      expect(b.weeklyDiscount).toBe(1400)
      expect(b.subtotal).toBe(12600)
      expect(b.serviceFee).toBe(1834)
      expect(b.taxes).toBe(1048)
      expect(b.total).toBe(15982)
      expect(hasWeeklyDiscount(b)).toBe(true)
    })
  })

  describe('kampanya indirimi', () => {
    it('uygun kampanya için indirimi ve başlığı uygular', () => {
      expect(isListingEligibleForCampaign(baseListing, beachCampaign)).toBe(true)

      const b = priceBreakdown(baseListing, '2026-07-01', '2026-07-05', beachCampaign)
      expect(b).not.toBeNull()
      if (!b) return

      expect(b.nights).toBe(4)
      expect(b.campaignDiscount).toBe(1200)
      expect(b.campaignRate).toBe(0.15)
      expect(b.campaignTitle).toBe('Ege Erken Rezervasyon')
      expect(b.subtotal).toBe(6800)
      expect(b.serviceFee).toBe(1022)
      expect(b.taxes).toBe(584)
      expect(b.total).toBe(8906)
      expect(hasCampaignDiscount(b)).toBe(true)
    })

    it('haftalık indirim ile kampanya indirimini sırayla uygular', () => {
      const b = priceBreakdown(baseListing, '2026-07-01', '2026-07-08', beachCampaign)
      expect(b).not.toBeNull()
      if (!b) return

      expect(b.weeklyDiscount).toBe(1400)
      expect(b.campaignDiscount).toBe(1890)
      expect(b.subtotal).toBe(10710)
      expect(b.serviceFee).toBe(1569)
      expect(b.taxes).toBe(897)
      expect(b.total).toBe(13676)
      expect(hasWeeklyDiscount(b)).toBe(true)
      expect(hasCampaignDiscount(b)).toBe(true)
    })

    it('şehir veya kategori eşleşmeyen kampanyayı uygulamaz', () => {
      const wrongCity: Campaign = { ...beachCampaign, cities: ['Uludağ'] }
      const wrongCategory: Campaign = { ...beachCampaign, category: 'skiing' }
      const zeroRate: Campaign = { ...beachCampaign, discountRate: 0 }

      expect(isListingEligibleForCampaign(baseListing, wrongCity)).toBe(false)
      expect(isListingEligibleForCampaign(baseListing, wrongCategory)).toBe(false)
      expect(isListingEligibleForCampaign(baseListing, zeroRate)).toBe(false)
      expect(isListingEligibleForCampaign(baseListing, null)).toBe(false)

      const b = priceBreakdown(baseListing, '2026-07-01', '2026-07-05', wrongCity)
      expect(b?.campaignDiscount).toBe(0)
      expect(b?.campaignRate).toBeUndefined()
      expect(b?.campaignTitle).toBeUndefined()
      expect(hasCampaignDiscount(b)).toBe(false)
    })

    it('category null ve cities boş olan genel kampanyayı tüm ilanlara uygular', () => {
      const globalCampaign: Campaign = {
        ...beachCampaign,
        category: null,
        cities: [],
        discountRate: 0.1,
      }
      expect(isListingEligibleForCampaign(baseListing, globalCampaign)).toBe(true)
      const b = priceBreakdown(baseListing, '2026-07-01', '2026-07-03', globalCampaign)
      expect(b?.campaignDiscount).toBe(400)
      expect(b?.subtotal).toBe(3600)
    })
  })

  describe('geçersiz tarih aralığı', () => {
    it('eksik, aynı gün veya ters tarih aralığında null döner', () => {
      expect(priceBreakdown(baseListing, null, '2026-07-05')).toBeNull()
      expect(priceBreakdown(baseListing, '2026-07-01', null)).toBeNull()
      expect(priceBreakdown(baseListing, null, null)).toBeNull()
      expect(priceBreakdown(baseListing, '2026-07-05', '2026-07-05')).toBeNull()
      expect(priceBreakdown(baseListing, '2026-07-10', '2026-07-05')).toBeNull()

      expect(hasWeeklyDiscount(null)).toBe(false)
      expect(hasCampaignDiscount(null)).toBe(false)
    })
  })
})
