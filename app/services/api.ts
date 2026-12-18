/**
 * Yerel API istemcisi — Nuxt'ın kendi sunucusundaki /api uçlarını ($fetch) çağırır.
 * Sayfalar ve store'lar veriye yalnızca bu katman üzerinden ulaşır; gerçek bir backend'e
 * geçerken değişecek tek yer burasıdır.
 */
import type { CitySeed, Experience, Host, Listing, ListingDetail, PhotoQueries, Review, Service } from '#shared/types'
import type { ListingQuery } from '#shared/utils/filter'

export type { ListingQuery }

export const api = {
  listings: () => $fetch<Listing[]>('/api/listings'),
  search: (query: ListingQuery) => $fetch<Listing[]>('/api/listings/search', { method: 'POST', body: query }),
  listing: (id: string) => $fetch<ListingDetail>(`/api/listings/${encodeURIComponent(id)}`),
  similar: (id: string) => $fetch<Listing[]>(`/api/listings/${encodeURIComponent(id)}/similar`),
  priceHistogram: () => $fetch<{ min: number; max: number; counts: number[] }>('/api/listings/price-histogram'),
  hosts: () => $fetch<Host[]>('/api/hosts'),
  host: (id: string) => $fetch<{ host: Host; listings: Listing[]; reviews: Review[] }>(`/api/hosts/${encodeURIComponent(id)}`),
  reviews: (listingId?: string) => $fetch<Review[]>('/api/reviews', { query: listingId ? { listingId } : {} }),
  experiences: () => $fetch<Experience[]>('/api/experiences'),
  experience: (id: string) => $fetch<Experience>(`/api/experiences/${encodeURIComponent(id)}`),
  cities: () => $fetch<CitySeed[]>('/api/cities'),
  services: () => $fetch<Service[]>('/api/services'),
  locations: (q: string) => $fetch<string[]>('/api/locations', { query: { q } }),
  photoQueries: () => $fetch<PhotoQueries>('/api/photo-queries'),
}
