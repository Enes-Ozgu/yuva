import { Router } from 'express'
import { normalize } from '#shared/utils/filter'
import type { CatalogRepository } from '../repository'
import {
  notFound,
  paginate,
  parseEnumParam,
  parsePagination,
  parseString,
  routeParam,
  sendOk,
} from '../http'
import { REVIEW_SORTS, sortReviews } from './listings'

const EXPERIENCE_SORTS = ['price-asc', 'price-desc', 'rating'] as const

export function createCatalogRouter(repo: CatalogRepository): Router {
  const router = Router()

  router.get('/health', (_req, res) => {
    sendOk(res, { status: 'ok', timestamp: new Date().toISOString() })
  })

  router.get('/categories', (_req, res) => {
    sendOk(res, repo.getCategories())
  })

  router.get('/categories/:key', (req, res) => {
    const key = routeParam(req.params.key)
    const category = repo.getCategory(key)
    if (!category) {
      throw notFound(`Kategori bulunamadı: ${key}`)
    }
    sendOk(res, category)
  })

  router.get('/hosts', (req, res) => {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>, 20)
    const { data, meta } = paginate(repo.getHosts(), page, limit)
    sendOk(res, data, meta)
  })

  router.get('/hosts/:id', (req, res) => {
    const id = routeParam(req.params.id)
    const host = repo.getHost(id)
    if (!host) {
      throw notFound(`Ev sahibi bulunamadı: ${id}`)
    }
    const listings = repo.getListings().filter((l) => l.hostId === id)
    const listingIds = new Set(listings.map((l) => l.id))
    const reviews = sortReviews(
      repo.getReviews().filter((r) => listingIds.has(r.listingId)),
      'newest',
    )
    sendOk(res, { host, listings, reviews })
  })

  router.get('/experiences', (req, res) => {
    const q = req.query as Record<string, unknown>
    const city = parseString(q.city)
    const category = parseString(q.category)
    const sort = parseEnumParam(q.sort, 'sort', EXPERIENCE_SORTS)
    const { page, limit } = parsePagination(q, 20)

    let items = repo.getExperiences()
    if (city) {
      const normCity = normalize(city)
      items = items.filter((e) => normalize(e.city) === normCity)
    }
    if (category) {
      const normCat = normalize(category)
      items = items.filter((e) => normalize(e.category) === normCat)
    }

    if (sort === 'price-asc') {
      items = [...items].sort((a, b) => a.price - b.price)
    } else if (sort === 'price-desc') {
      items = [...items].sort((a, b) => b.price - a.price)
    } else if (sort === 'rating') {
      items = [...items].sort((a, b) => b.rating - a.rating)
    }

    const { data, meta } = paginate(items, page, limit)
    sendOk(res, data, meta)
  })

  router.get('/experiences/:id', (req, res) => {
    const id = routeParam(req.params.id)
    const experience = repo.getExperience(id)
    if (!experience) {
      throw notFound(`Deneyim bulunamadı: ${id}`)
    }
    sendOk(res, experience)
  })

  router.get('/reviews', (req, res) => {
    const q = req.query as Record<string, unknown>
    const listingId = parseString(q.listingId)
    const sort = parseEnumParam(q.sort, 'sort', REVIEW_SORTS) ?? 'newest'
    const { page, limit } = parsePagination(q, 20)

    const source = listingId ? repo.getReviewsByListing(listingId) : repo.getReviews()
    const sorted = sortReviews(source, sort)
    const { data, meta } = paginate(sorted, page, limit)
    sendOk(res, data, meta)
  })

  router.get('/cities', (_req, res) => {
    const counts = new Map<string, number>()
    for (const l of repo.getListings()) {
      counts.set(l.city, (counts.get(l.city) ?? 0) + 1)
    }
    const cities = repo.getCities().map((c) => ({
      ...c,
      listingCount: counts.get(c.city) ?? 0,
    }))
    sendOk(res, cities)
  })

  router.get('/services', (req, res) => {
    const q = req.query as Record<string, unknown>
    const city = parseString(q.city)
    const category = parseString(q.category)
    const { page, limit } = parsePagination(q, 20)

    let items = repo.getServices()
    if (city) {
      const normCity = normalize(city)
      items = items.filter((s) => normalize(s.city) === normCity)
    }
    if (category) {
      const normCat = normalize(category)
      items = items.filter((s) => normalize(s.category) === normCat)
    }

    const { data, meta } = paginate(items, page, limit)
    sendOk(res, data, meta)
  })

  router.get('/campaigns', (_req, res) => {
    sendOk(res, repo.getCampaigns())
  })

  router.get('/campaigns/:slug', (req, res) => {
    const slug = routeParam(req.params.slug)
    const campaign = repo.getCampaign(slug)
    if (!campaign) {
      throw notFound(`Kampanya bulunamadı: ${slug}`)
    }
    sendOk(res, campaign)
  })

  router.get('/banners', (_req, res) => {
    sendOk(res, repo.getBanners())
  })

  router.get('/suggestions', (req, res) => {
    const q = parseString(req.query.q)
    const all = repo.getCities().map((c) => `${c.city}, ${c.country}`)
    if (!q) {
      sendOk(res, all.slice(0, 8))
      return
    }
    const normQ = normalize(q)
    const matched = all.filter((label) => normalize(label).includes(normQ)).slice(0, 8)
    sendOk(res, matched)
  })

  router.get('/photo-queries', (_req, res) => {
    sendOk(res, repo.getPhotoQueries())
  })

  return router
}
