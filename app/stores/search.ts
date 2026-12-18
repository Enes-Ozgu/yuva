import { defineStore } from 'pinia'
import { computed, nextTick, reactive, ref } from 'vue'
import type {
  AmenityKey,
  CategoryKey,
  GuestCounts,
  PlaceType,
  PropertyType,
  SearchFilters,
  SearchQuery,
  SortKey,
} from '#shared/types'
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

const SORT_KEYS: readonly SortKey[] = ['recommended', 'price-asc', 'price-desc', 'rating']
const PLACE_TYPES: readonly PlaceType[] = ['any', 'room', 'entire']

const strParam = (v: unknown): string | null => {
  const raw = Array.isArray(v) ? v[0] : v
  return typeof raw === 'string' && raw.length > 0 ? raw : null
}

const numParam = (v: unknown): number | null => {
  const s = strParam(v)
  if (!s) return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

const boolParam = (v: unknown): boolean => {
  const s = strParam(v)
  return s === 'true' || s === '1'
}

const readPage = (q: LocationQuery): number => {
  const n = numParam(q.page)
  return n && Number.isInteger(n) && n >= 1 ? n : 1
}

export const useSearchStore = defineStore('search', () => {
  const query = reactive<SearchQuery>({ location: '', checkIn: null, checkOut: null, guests: emptyGuests() })
  const filters = reactive<SearchFilters>(defaultFilters())
  const category = ref<CategoryKey | null>(null)
  const sort = ref<SortKey>('recommended')
  const page = ref(1)
  const showTotalPrice = ref(false)
  const syncingFromRoute = ref(false)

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
    page.value = 1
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

  function toSearchRouteQuery(pageNum = page.value): Record<string, string> {
    const q = toRouteQuery()
    if (sort.value !== 'recommended') q.sort = sort.value
    if (filters.placeType !== 'any') q.placeType = filters.placeType
    if (filters.priceMin != null) q.priceMin = String(filters.priceMin)
    if (filters.priceMax != null) q.priceMax = String(filters.priceMax)
    if (filters.bedrooms > 0) q.bedrooms = String(filters.bedrooms)
    if (filters.beds > 0) q.beds = String(filters.beds)
    if (filters.baths > 0) q.baths = String(filters.baths)
    if (filters.amenities.length) q.amenities = filters.amenities.join(',')
    if (filters.propertyTypes.length) q.propertyTypes = filters.propertyTypes.join(',')
    if (filters.instantBook) q.instantBook = '1'
    if (filters.superhost) q.superhost = '1'
    if (filters.guestFavorite) q.guestFavorite = '1'
    if (pageNum > 1) q.page = String(pageNum)
    return q
  }

  function hydrateFromRoute(q: LocationQuery, options?: { includeFilters?: boolean }): void {
    syncingFromRoute.value = true
    query.location = strParam(q.location) ?? ''
    query.checkIn = strParam(q.checkin)
    query.checkOut = strParam(q.checkout)
    query.guests = {
      adults: numParam(q.adults) ?? 0,
      children: numParam(q.children) ?? 0,
      infants: numParam(q.infants) ?? 0,
      pets: numParam(q.pets) ?? 0,
    }
    category.value = (strParam(q.category) as CategoryKey | null) ?? null

    if (options?.includeFilters ?? true) {
      const sortRaw = strParam(q.sort)
      sort.value = sortRaw && (SORT_KEYS as readonly string[]).includes(sortRaw) ? (sortRaw as SortKey) : 'recommended'

      const next = defaultFilters()
      const pt = strParam(q.placeType)
      if (pt && (PLACE_TYPES as readonly string[]).includes(pt)) next.placeType = pt as PlaceType
      next.priceMin = numParam(q.priceMin)
      next.priceMax = numParam(q.priceMax)
      next.bedrooms = Math.max(0, Math.floor(numParam(q.bedrooms) ?? 0))
      next.beds = Math.max(0, Math.floor(numParam(q.beds) ?? 0))
      next.baths = Math.max(0, Math.floor(numParam(q.baths) ?? 0))
      const am = strParam(q.amenities)
      next.amenities = am ? (am.split(',').filter(Boolean) as AmenityKey[]) : []
      const prop = strParam(q.propertyTypes)
      next.propertyTypes = prop ? (prop.split(',').filter(Boolean) as PropertyType[]) : []
      next.instantBook = boolParam(q.instantBook)
      next.superhost = boolParam(q.superhost)
      next.guestFavorite = boolParam(q.guestFavorite)
      Object.assign(filters, next)

      page.value = readPage(q)
    }

    if (import.meta.server) {
      syncingFromRoute.value = false
    } else {
      void nextTick(() => {
        syncingFromRoute.value = false
      })
    }
  }

  return {
    query,
    filters,
    category,
    sort,
    page,
    showTotalPrice,
    syncingFromRoute,
    activeFilterCount,
    resetFilters,
    resetQuery,
    resetAll,
    toRouteQuery,
    toSearchRouteQuery,
    hydrateFromRoute,
  }
})
