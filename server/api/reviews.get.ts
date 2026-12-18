import { REVIEWS } from '../data/listings'

/** GET /api/reviews?listingId=l1 — yorumlar (isteğe bağlı ilan filtresi). */
export default defineEventHandler((event) => {
  const { listingId } = getQuery(event)
  return typeof listingId === 'string' ? REVIEWS.filter((r) => r.listingId === listingId) : REVIEWS
})
