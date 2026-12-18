import type { PhotoQueries } from '#shared/types'
import { EXPERIENCE_QUERIES, GENERIC_INTERIOR, INTERIOR_QUERIES } from '../data/listings'

/** GET /api/photo-queries — istemcinin Wikimedia Commons'tan fotoğraf araması için sorgular. */
export default defineEventHandler((): PhotoQueries => ({
  interior: INTERIOR_QUERIES,
  generic: GENERIC_INTERIOR,
  experiences: EXPERIENCE_QUERIES,
}))
