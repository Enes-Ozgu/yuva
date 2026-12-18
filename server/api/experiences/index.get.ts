import { EXPERIENCES } from '../../data/listings'

/** GET /api/experiences — deneyimler. */
export default defineEventHandler(async () => {
  await simulateLatency()
  return EXPERIENCES
})
