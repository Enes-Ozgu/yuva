import { LISTINGS } from '../../data/listings'

/** GET /api/listings — tüm ilanlar (katalog store'u açılışta bunu çeker). */
export default defineEventHandler(async () => {
  await simulateLatency()
  return LISTINGS
})
