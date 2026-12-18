import { priceHistogram } from '#shared/utils/filter'
import { LISTINGS } from '../../data/listings'

/** GET /api/listings/price-histogram — filtre modalındaki fiyat grafiği. */
export default defineEventHandler(() => priceHistogram(LISTINGS))
