/**
 * Katalog API istemcisi — Express API'deki (server-api) /api uçlarını ($fetch) çağırır.
 * Sayfalar ve store'lar veriye yalnızca bu katman üzerinden ulaşır.
 */
import type {
  ApiErrorBody,
  ApiErrorCode,
  ApiResponse,
  Banner,
  Campaign,
  Category,
  CitySeed,
  Experience,
  Host,
  Listing,
  ListingDetail,
  PaginationMeta,
  PhotoQueries,
  Review,
  Service,
} from '#shared/types'
import type { ListingQuery } from '#shared/utils/filter'

export type { ListingQuery }

export interface SearchOptions {
  page?: number
  limit?: number
}

export interface SearchListingsQuery extends ListingQuery {
  campaign?: string | null
  hostId?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode | 'NETWORK'

  constructor(status: number, code: ApiErrorCode | 'NETWORK', message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

interface FetchErrorLike {
  statusCode?: number
  status?: number
  response?: { status?: number }
  data?: unknown
  message?: string
}

function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err
  if (err && typeof err === 'object') {
    const e = err as FetchErrorLike
    const status = e.statusCode ?? e.status ?? e.response?.status ?? 0
    const body = e.data as Partial<ApiErrorBody> | undefined
    const code = body?.error?.code
    const message = body?.error?.message ?? e.message ?? 'API isteği başarısız oldu.'
    if (code === 'BAD_REQUEST' || code === 'NOT_FOUND' || code === 'INTERNAL') {
      return new ApiError(status || 500, code, message)
    }
    return new ApiError(status, status >= 500 ? 'INTERNAL' : 'NETWORK', message)
  }
  return new ApiError(0, 'NETWORK', err instanceof Error ? err.message : String(err))
}

async function request<T>(
  path: string,
  query?: Record<string, string | number | boolean | undefined>,
): Promise<ApiResponse<T>> {
  try {
    const baseURL = useRuntimeConfig().public.apiBase
    return await $fetch<ApiResponse<T>>(path, { baseURL, query })
  } catch (err) {
    throw toApiError(err)
  }
}

async function getData<T>(
  path: string,
  query?: Record<string, string | number | boolean | undefined>,
): Promise<T> {
  const res = await request<T>(path, query)
  return res.data
}

function buildSearchParams(
  query: SearchListingsQuery,
  opts?: SearchOptions,
): Record<string, string | number | boolean> {
  const params: Record<string, string | number | boolean> = {}
  const f = query.filters

  if (query.location) params.location = query.location
  if (query.checkIn) params.checkIn = query.checkIn
  if (query.checkOut) params.checkOut = query.checkOut
  if (query.guests) {
    if (query.guests.adults > 0) params.adults = query.guests.adults
    if (query.guests.children > 0) params.children = query.guests.children
    if (query.guests.infants > 0) params.infants = query.guests.infants
    if (query.guests.pets > 0) params.pets = query.guests.pets
  }
  if (query.category) params.category = query.category
  if (query.campaign) params.campaign = query.campaign
  if (query.hostId) params.hostId = query.hostId
  if (query.sort) params.sort = query.sort

  if (f) {
    if (f.placeType && f.placeType !== 'any') params.placeType = f.placeType
    if (f.priceMin != null) params.priceMin = f.priceMin
    if (f.priceMax != null) params.priceMax = f.priceMax
    if (f.bedrooms && f.bedrooms > 0) params.bedrooms = f.bedrooms
    if (f.beds && f.beds > 0) params.beds = f.beds
    if (f.baths && f.baths > 0) params.baths = f.baths
    if (f.amenities?.length) params.amenities = f.amenities.join(',')
    if (f.propertyTypes?.length) params.propertyTypes = f.propertyTypes.join(',')
    if (f.instantBook) params.instantBook = true
    if (f.superhost) params.superhost = true
    if (f.guestFavorite) params.guestFavorite = true
  }

  if (opts?.page !== undefined) params.page = opts.page
  if (opts?.limit !== undefined) params.limit = opts.limit

  return params
}

export const api = {
  listings: () => getData<Listing[]>('/listings', { limit: 200 }),
  search: async (
    query: SearchListingsQuery,
    opts?: SearchOptions,
  ): Promise<{ items: Listing[]; meta: PaginationMeta }> => {
    const res = await request<Listing[]>('/listings', buildSearchParams(query, opts))
    const page = opts?.page ?? 1
    const limit = opts?.limit ?? 20
    const meta: PaginationMeta = res.meta ?? {
      page,
      limit,
      total: res.data.length,
      totalPages: Math.ceil(res.data.length / limit),
    }
    return { items: res.data, meta }
  },
  listing: (id: string) => getData<ListingDetail>(`/listings/${encodeURIComponent(id)}`),
  similar: (id: string) => getData<Listing[]>(`/listings/${encodeURIComponent(id)}/similar`),
  priceHistogram: () => getData<{ min: number; max: number; counts: number[] }>('/listings/price-histogram'),
  hosts: () => getData<Host[]>('/hosts', { limit: 200 }),
  host: (id: string) =>
    getData<{ host: Host; listings: Listing[]; reviews: Review[] }>(`/hosts/${encodeURIComponent(id)}`),
  reviews: (listingId?: string) =>
    listingId
      ? getData<Review[]>(`/listings/${encodeURIComponent(listingId)}/reviews`, { limit: 200 })
      : getData<Review[]>('/reviews', { limit: 200 }),
  experiences: () => getData<Experience[]>('/experiences', { limit: 200 }),
  experience: (id: string) => getData<Experience>(`/experiences/${encodeURIComponent(id)}`),
  cities: () => getData<CitySeed[]>('/cities'),
  services: () => getData<Service[]>('/services', { limit: 200 }),
  locations: (q: string) => getData<string[]>('/suggestions', { q }),
  photoQueries: () => getData<PhotoQueries>('/photo-queries'),
  categories: () => getData<Category[]>('/categories'),
  campaigns: () => getData<Campaign[]>('/campaigns'),
  campaign: (slug: string) => getData<Campaign>(`/campaigns/${encodeURIComponent(slug)}`),
  banners: () => getData<Banner[]>('/banners'),
}
