import { SERVICES } from '../data/services'

/** GET /api/services — konaklama sırasında alınabilecek hizmetler. */
export default defineEventHandler(async () => {
  await simulateLatency()
  return SERVICES
})
