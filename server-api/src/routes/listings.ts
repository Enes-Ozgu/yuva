import { Router } from 'express'
import type { AmenityKey, CategoryKey, ListingDetail, PlaceType, PropertyType, Review, SortKey } from '#shared/types'
import { filterListings, priceHistogram, type ListingQuery } from '#shared/utils/filter'
import type { CatalogRepository } from '../repository'
import {
  badRequest,
  notFound,
  paginate,
  parseBooleanParam,
  parseCsvEnumParam,
  parseDateParam,
  parseEnumParam,
  parseIntParam,
  parseNumberParam,
  parsePagination,
  parseString,
  routeParam,
  sendOk,
} from '../http'

const CATEGORY_KEYS: readonly CategoryKey[] = [
  'icons', 'beach', 'cabins', 'amazing-views', 'pools', 'countryside', 'tiny-homes', 'lakefront',
  'design', 'omg', 'castles', 'skiing', 'tropical', 'camping', 'mansions', 'trending',
]

const PLACE_TYPES: readonly PlaceType[] = ['any', 'room', 'entire']

const PROPERTY_TYPES: readonly PropertyType[] = ['house', 'apartment', 'guesthouse', 'hotel']

const AMENITY_KEYS: readonly AmenityKey[] = [
  'wifi', 'kitchen', 'washer', 'dryer', 'ac', 'heating', 'workspace', 'tv', 'pool', 'hot-tub',
  'parking', 'ev-charger', 'gym', 'bbq', 'fireplace', 'beachfront', 'waterfront', 'ski-in',
  'smoke-alarm', 'co-alarm', 'pets', 'self-checkin',
]

const SORT_KEYS: readonly SortKey[] = ['recommended', 'price-asc', 'price-desc', 'rating']

export const REVIEW_SORTS = ['newest', 'highest', 'lowest'] as const
export type ReviewSortKey = (typeof REVIEW_SORTS)[number]

export function sortReviews(reviews: readonly Review[], sort: ReviewSortKey): Review[] {
  const copy = [...reviews]
  switch (sort) {
    case 'highest':
      return copy.sort((a, b) => b.rating - a.rating || b.date.localeCompare(a.date))
    case 'lowest':
      return copy.sort((a, b) => a.rating - b.rating || b.date.localeCompare(a.date))
    case 'newest':
    default:
      return copy.sort((a, b) => b.date.localeCompare(a.date))
  }
}

export function createListingsRouter(repo: CatalogRepository): Router {
  const router = Router()

  router.get('/listings', (req, res) => {
    const q = req.query as Record<string, unknown>

    const location = parseString(q.location)
    const checkIn = parseDateParam(q.checkIn, 'checkIn')
    const checkOut = parseDateParam(q.checkOut, 'checkOut')
    if (checkIn && checkOut && checkOut <= checkIn) {
      throw badRequest('checkOut tarihi checkIn tarihinden sonra olmalıdır.')
    }

    const adults = parseIntParam(q.adults, 'adults', { min: 0 })
    const children = parseIntParam(q.children, 'children', { min: 0 })
    const infants = parseIntParam(q.infants, 'infants', { min: 0 })
    const pets = parseIntParam(q.pets, 'pets', { min: 0 })

    const category = parseEnumParam(q.category, 'category', CATEGORY_KEYS)
    const campaignSlug = parseString(q.campaign)
    const placeType = parseEnumParam(q.placeType, 'placeType', PLACE_TYPES)
    const priceMin = parseNumberParam(q.priceMin, 'priceMin', { min: 0 })
    const priceMax = parseNumberParam(q.priceMax, 'priceMax', { min: 0 })
    if (priceMin !== undefined && priceMax !== undefined && priceMin > priceMax) {
      throw badRequest('priceMin değeri priceMax değerinden büyük olamaz.')
    }

    const bedrooms = parseIntParam(q.bedrooms, 'bedrooms', { min: 0 })
    const beds = parseIntParam(q.beds, 'beds', { min: 0 })
    const baths = parseIntParam(q.baths, 'baths', { min: 0 })
    const amenities = parseCsvEnumParam(q.amenities, 'amenities', AMENITY_KEYS)
    const propertyTypes = parseCsvEnumParam(q.propertyTypes, 'propertyTypes', PROPERTY_TYPES)
    const instantBook = parseBooleanParam(q.instantBook, 'instantBook')
    const superhost = parseBooleanParam(q.superhost, 'superhost')
    const guestFavorite = parseBooleanParam(q.guestFavorite, 'guestFavorite')
    const hostId = parseString(q.hostId)
    const sort = parseEnumParam(q.sort, 'sort', SORT_KEYS)
    const { page, limit } = parsePagination(q, 20)

    let source = repo.getListings()

    if (campaignSlug) {
      const campaign = repo.getCampaign(campaignSlug)
      if (!campaign) {
        throw notFound(`Kampanya bulunamadı: ${campaignSlug}`)
      }
      source = source.filter((l) => {
        const matchesCategory = !campaign.category || l.categories.includes(campaign.category)
        const matchesCity = campaign.cities.length === 0 || campaign.cities.includes(l.city)
        return matchesCategory && matchesCity
      })
    }

    if (hostId) {
      source = source.filter((l) => l.hostId === hostId)
    }

    const hasGuests =
      adults !== undefined || children !== undefined || infants !== undefined || pets !== undefined

    const query: ListingQuery = {
      location,
      checkIn: checkIn ?? null,
      checkOut: checkOut ?? null,
      guests: hasGuests
        ? {
            adults: adults ?? 0,
            children: children ?? 0,
            infants: infants ?? 0,
            pets: pets ?? 0,
          }
        : undefined,
      category: category ?? null,
      filters: {
        placeType,
        priceMin: priceMin ?? null,
        priceMax: priceMax ?? null,
        bedrooms,
        beds,
        baths,
        amenities,
        propertyTypes,
        instantBook,
        superhost,
        guestFavorite,
      },
      sort,
    }

    const filtered = filterListings(source, query, (id) => repo.getHost(id))
    const { data, meta } = paginate(filtered, page, limit)
    sendOk(res, data, meta)
  })

  router.get('/listings/price-histogram', (_req, res) => {
    const listings = repo.getListings()
    sendOk(res, priceHistogram(listings))
  })

  router.get('/listings/:id', (req, res) => {
    const id = routeParam(req.params.id)
    const listing = repo.getListing(id)
    if (!listing) {
      throw notFound(`İlan bulunamadı: ${id}`)
    }
    const host = repo.getHost(listing.hostId)
    if (!host) {
      throw notFound(`Ev sahibi bulunamadı: ${listing.hostId}`)
    }
    const reviews = sortReviews(repo.getReviewsByListing(id), 'newest')
    const detail: ListingDetail = { listing, host, reviews }
    sendOk(res, detail)
  })

  router.get('/listings/:id/similar', (req, res) => {
    const id = routeParam(req.params.id)
    const target = repo.getListing(id)
    if (!target) {
      throw notFound(`İlan bulunamadı: ${id}`)
    }
    const scored = repo
      .getListings()
      .filter((l) => l.id !== target.id)
      .map((l) => {
        const sameCity = l.city === target.city ? 3 : 0
        const sharedCats = l.categories.filter((c) => target.categories.includes(c)).length
        return { listing: l, score: sameCity + sharedCats }
      })
      .sort((a, b) => b.score - a.score || b.listing.rating - a.listing.rating)
      .slice(0, 8)
      .map((item) => item.listing)

    sendOk(res, scored)
  })

  router.get('/listings/:id/reviews', (req, res) => {
    const id = routeParam(req.params.id)
    const listing = repo.getListing(id)
    if (!listing) {
      throw notFound(`İlan bulunamadı: ${id}`)
    }
    const q = req.query as Record<string, unknown>
    const sort = parseEnumParam(q.sort, 'sort', REVIEW_SORTS) ?? 'newest'
    const { page, limit } = parsePagination(q, 20)
    const sorted = sortReviews(repo.getReviewsByListing(id), sort)
    const { data, meta } = paginate(sorted, page, limit)
    sendOk(res, data, meta)
  })

  return router
}
