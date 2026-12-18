import { CITIES } from '../data/listings'

/** GET /api/cities — şehirler (footer, site haritası ve konuma uygun fotoğraf sorguları). */
export default defineEventHandler(() => CITIES)
