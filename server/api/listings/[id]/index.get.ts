import type { ListingDetail } from '#shared/types'
import { getHost, getListing, getReviews } from '../../../data/listings'

/** GET /api/listings/:id — ilan + ev sahibi + yorumlar. */
export default defineEventHandler(async (event): Promise<ListingDetail> => {
  const id = getRouterParam(event, 'id') ?? ''
  const listing = getListing(id)
  if (!listing) throw createError({ statusCode: 404, statusMessage: 'İlan bulunamadı' })
  await simulateLatency()
  return { listing, host: getHost(listing.hostId)!, reviews: getReviews(id) }
})
