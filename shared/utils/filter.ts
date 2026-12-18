import type { CategoryKey, Host, Listing, SearchFilters, SearchQuery, SortKey } from '#shared/types'
import { overlaps } from './date'
import { totalGuests } from './format'

/** /api/listings/search gövdesi — hem sunucu hem istemci (canlı sonuç sayısı) kullanır. */
export interface ListingQuery extends Partial<SearchQuery> {
  category?: CategoryKey | null
  filters?: Partial<SearchFilters>
  sort?: SortKey
}

export const normalize = (s: string): string => s.toLocaleLowerCase('tr-TR').trim()

export function filterListings(listings: Listing[], q: ListingQuery, getHost: (id: string) => Host | undefined): Listing[] {
  const f = q.filters ?? {}
  let res = listings.filter((l) => {
    if (q.category && !l.categories.includes(q.category)) return false
    if (q.location && q.location !== 'Yakındaki yerler') {
      const loc = normalize(q.location)
      if (!normalize(`${l.city} ${l.country} ${l.title}`).includes(loc)) return false
    }
    if (q.guests && totalGuests(q.guests) > l.maxGuests) return false
    if (q.guests?.pets && !l.amenities.includes('pets')) return false
    if (q.checkIn && q.checkOut && overlaps(q.checkIn, q.checkOut, l.bookedRanges)) return false
    if (f.placeType && f.placeType !== 'any' && l.placeType !== f.placeType) return false
    if (f.priceMin != null && l.pricePerNight < f.priceMin) return false
    if (f.priceMax != null && l.pricePerNight > f.priceMax) return false
    if (f.bedrooms && l.bedrooms < f.bedrooms) return false
    if (f.beds && l.beds < f.beds) return false
    if (f.baths && l.baths < f.baths) return false
    if (f.amenities?.length && !f.amenities.every((a) => l.amenities.includes(a))) return false
    if (f.propertyTypes?.length && !f.propertyTypes.includes(l.propertyType)) return false
    if (f.instantBook && !l.instantBook) return false
    if (f.guestFavorite && !l.isGuestFavorite) return false
    if (f.superhost && !getHost(l.hostId)?.isSuperhost) return false
    return true
  })
  switch (q.sort) {
    case 'price-asc':
      res = [...res].sort((a, b) => a.pricePerNight - b.pricePerNight)
      break
    case 'price-desc':
      res = [...res].sort((a, b) => b.pricePerNight - a.pricePerNight)
      break
    case 'rating':
      res = [...res].sort((a, b) => b.rating - a.rating)
      break
  }
  return res
}

export function priceHistogram(listings: Listing[], bins = 40): { min: number; max: number; counts: number[] } {
  const prices = listings.map((l) => l.pricePerNight)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const step = (max - min) / bins || 1
  const counts = Array.from({ length: bins }, () => 0)
  prices.forEach((p) => {
    const i = Math.min(bins - 1, Math.floor((p - min) / step))
    counts[i] = (counts[i] ?? 0) + 1
  })
  return { min, max, counts }
}
