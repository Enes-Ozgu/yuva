import type { ListingQuery } from '#shared/utils/filter'
import { filterListings } from '#shared/utils/filter'
import { LISTINGS, getHost } from '../../data/listings'

/** POST /api/listings/search — konum, tarih, misafir, kategori, filtre ve sıralamaya göre arama. */
export default defineEventHandler(async (event) => {
  const query = (await readBody<ListingQuery>(event)) ?? {}
  await simulateLatency()
  return filterListings(LISTINGS, query, getHost)
})
