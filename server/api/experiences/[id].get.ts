import { getExperience } from '../../data/listings'

/** GET /api/experiences/:id */
export default defineEventHandler((event) => {
  const exp = getExperience(getRouterParam(event, 'id') ?? '')
  if (!exp) throw createError({ statusCode: 404, statusMessage: 'Deneyim bulunamadı' })
  return exp
})
