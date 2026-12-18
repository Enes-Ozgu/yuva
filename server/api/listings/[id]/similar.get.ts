import { LISTINGS, getListing } from '../../../data/listings'

/** GET /api/listings/:id/similar — aynı şehirdeki diğer ilanlar. */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const city = getListing(id)?.city
  await simulateLatency()
  return LISTINGS.filter((l) => l.id !== id && l.city === city).slice(0, 8)
})
