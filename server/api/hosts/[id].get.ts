import { LISTINGS, REVIEWS, getHost } from '../../data/listings'

/** GET /api/hosts/:id — ev sahibi profili, ilanları ve ilanlarına gelen yorumlar. */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const host = getHost(id)
  if (!host) throw createError({ statusCode: 404, statusMessage: 'Ev sahibi bulunamadı' })
  const listings = LISTINGS.filter((l) => l.hostId === id)
  const ids = new Set(listings.map((l) => l.id))
  await simulateLatency()
  return { host, listings, reviews: REVIEWS.filter((r) => ids.has(r.listingId)) }
})
