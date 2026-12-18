import { defineStore } from 'pinia'
import { computed, reactive, ref } from 'vue'
import type { CategoryKey, GuestCounts, SearchFilters, SearchQuery, SortKey } from '#shared/types'
import type { LocationQuery } from 'vue-router'

export const emptyGuests = (): GuestCounts => ({ adults: 0, children: 0, infants: 0, pets: 0 })

export const defaultFilters = (): SearchFilters => ({
  placeType: 'any',
  priceMin: null,
  priceMax: null,
  bedrooms: 0,
  beds: 0,
  baths: 0,
  amenities: [],
  propertyTypes: [],
  instantBook: false,
  superhost: false,
  guestFavorite: false,
})

const str = (v: unknown): string | null => (typeof v === 'string' && v.length ? v : null)
const num = (v: unknown): number => {
  const n = Number(str(v))
  return Number.isFinite(n) ? n : 0
}

export const useSearchStore = defineStore('search', () => {
  const query = reactive<SearchQuery>({ location: '', checkIn: null, checkOut: null, guests: emptyGuests() })
  const filters = reactive<SearchFilters>(defaultFilters())
  const category = ref<CategoryKey | null>(null)
  const sort = ref<SortKey>('recommended')
  const showTotalPrice = ref(false)

  const activeFilterCount = computed(() => {
    let c = 0
    if (filters.placeType !== 'any') c++
    if (filters.priceMin != null || filters.priceMax != null) c++
    if (filters.bedrooms || filters.beds || filters.baths) c++
    c += filters.amenities.length + filters.propertyTypes.length
    if (filters.instantBook) c++
    if (filters.superhost) c++
    if (filters.guestFavorite) c++
    return c
  })

  function resetFilters(): void {
    Object.assign(filters, defaultFilters())
  }

  function resetQuery(): void {
    Object.assign(query, { location: '', checkIn: null, checkOut: null, guests: emptyGuests() })
  }
  function resetAll(): void {
    resetQuery()
    resetFilters()
    category.value = null
    sort.value = 'recommended'
    showTotalPrice.value = false
  }

  /** URL is the source of truth for /s — shareable, back-button friendly. */
  function toRouteQuery(): Record<string, string> {
    const q: Record<string, string> = {}
    if (query.location) q.location = query.location
    if (query.checkIn) q.checkin = query.checkIn
    if (query.checkOut) q.checkout = query.checkOut
    const g = query.guests
    if (g.adults) q.adults = String(g.adults)
    if (g.children) q.children = String(g.children)
    if (g.infants) q.infants = String(g.infants)
    if (g.pets) q.pets = String(g.pets)
    if (category.value) q.category = category.value
    return q
  }

  function hydrateFromRoute(q: LocationQuery): void {
    query.location = str(q.location) ?? ''
    query.checkIn = str(q.checkin)
    query.checkOut = str(q.checkout)
    query.guests = {
      adults: num(q.adults),
      children: num(q.children),
      infants: num(q.infants),
      pets: num(q.pets),
    }
    category.value = (str(q.category) as CategoryKey | null) ?? null
  }

  return {
    query,
    filters,
    category,
    sort,
    showTotalPrice,
    activeFilterCount,
    resetFilters,
    resetQuery,
    resetAll,
    toRouteQuery,
    hydrateFromRoute,
  }
})
