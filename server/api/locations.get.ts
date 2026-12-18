import { normalize } from '#shared/utils/filter'
import { LISTINGS } from '../data/listings'

/** GET /api/locations?q=bod — arama kutusu için konum önerileri. */
export default defineEventHandler((event) => {
  const q = getQuery(event).q
  const term = normalize(typeof q === 'string' ? q : '')
  const all = [...new Set(LISTINGS.map((l) => `${l.city}, ${l.country}`))]
  return all.filter((k) => !term || normalize(k).includes(term)).slice(0, 7)
})
