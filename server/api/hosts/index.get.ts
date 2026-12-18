import { HOSTS } from '../../data/listings'

/** GET /api/hosts — tüm ev sahipleri. */
export default defineEventHandler(() => HOSTS)
