import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import {
  BANNERS,
  CAMPAIGNS,
  CATEGORIES,
  CITIES,
  EXPERIENCES,
  HOSTS,
  LISTINGS,
  PHOTO_QUERIES,
  REVIEWS,
  SERVICES,
} from './seed'

const dataDir = fileURLToPath(new URL('../data', import.meta.url))
mkdirSync(dataDir, { recursive: true })

const files: Record<string, unknown> = {
  'listings.json': LISTINGS,
  'hosts.json': HOSTS,
  'reviews.json': REVIEWS,
  'experiences.json': EXPERIENCES,
  'services.json': SERVICES,
  'cities.json': CITIES,
  'categories.json': CATEGORIES,
  'campaigns.json': CAMPAIGNS,
  'banners.json': BANNERS,
  'photo-queries.json': PHOTO_QUERIES,
}

for (const [name, payload] of Object.entries(files)) {
  writeFileSync(join(dataDir, name), `${JSON.stringify(payload, null, 2)}\n`, 'utf-8')
}

console.log(
  `Veri üretildi (${dataDir}): ${LISTINGS.length} ilan, ${HOSTS.length} ev sahibi, ${REVIEWS.length} yorum, ${EXPERIENCES.length} deneyim, ${SERVICES.length} hizmet, ${CAMPAIGNS.length} kampanya, ${BANNERS.length} banner.`,
)
