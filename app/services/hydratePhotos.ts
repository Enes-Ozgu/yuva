import { ref } from 'vue'
import { photoPool, type Photo } from './photos'
import type { InteriorKind } from '#shared/types'
import { useCatalogStore } from '~/stores/catalog'
import { createRng } from '#shared/utils/random'

export const photosReady = ref(false)

const IMAGES_PER_LISTING = 6
/**
 * Slot plan per listing: cover = a house/hotel at this place, then interiors,
 * and only ONE landmark/landscape shot — guests mainly want to see the home.
 */
const PLAN = [
  ['stay', 1],
  ['interior', 3],
  ['place', 1],
  ['stay', 1],
] as const

/** Global usage counter → photos are spread evenly across all listings. */
const usage = new Map<string, number>()

const hashSeed = (s: string): number => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261)

/**
 * Least-used-first allocation with a per-listing seeded shuffle:
 * - a photo is reused only after every photo in the pool has been used as often,
 * - ties are broken randomly but deterministically (stable across reloads).
 */
function allocate(pool: Photo[], count: number, taken: Set<string>, rand: () => number): string[] {
  const picked = pool
    .filter((p) => !taken.has(p.src))
    .map((p) => ({ src: p.src, uses: usage.get(p.src) ?? 0, r: rand() }))
    .sort((a, b) => a.uses - b.uses || a.r - b.r)
    .slice(0, count)
    .map((c) => c.src)
  picked.forEach((src) => {
    taken.add(src)
    usage.set(src, (usage.get(src) ?? 0) + 1)
  })
  return picked
}

/** Fisher–Yates with seeded RNG — final on-page order also looks natural, cover stays first. */
function shuffleTail(arr: string[], rand: () => number): string[] {
  const [cover, ...rest] = arr
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[rest[i], rest[j]] = [rest[j]!, rest[i]!]
  }
  return cover ? [cover, ...rest] : rest
}

interface Pools {
  place: Photo[]
  stay: Photo[]
  interior: Photo[]
  generic: Photo[]
}

function assign(city: string, pools: Pools): void {
  useCatalogStore().listings.filter((l) => l.city === city).forEach((l) => {
    const rand = createRng(hashSeed(l.id)).next
    const taken = new Set<string>()
    const imgs: string[] = []
    for (const [key, count] of PLAN) {
      imgs.push(...allocate(pools[key], count, taken, rand))
    }
    // Top up with home photos first; landmarks only as a last resort.
    for (const key of ['interior', 'stay', 'generic', 'place'] as const) {
      if (imgs.length >= IMAGES_PER_LISTING) break
      imgs.push(...allocate(pools[key], IMAGES_PER_LISTING - imgs.length, taken, rand))
    }
    if (imgs.length) l.images = shuffleTail(imgs.slice(0, IMAGES_PER_LISTING), rand)
  })
}

let started: Promise<void> | null = null

/** Fire-and-forget: sayfalar gerçek fotoğraflar gelene kadar yer tutucu gösterir. */
export function hydratePhotos(): Promise<void> {
  if (started) return started
  started = (async () => {
    const catalog = useCatalogStore()
    await catalog.init()
    const pq = catalog.photoQueries
    if (!pq) {
      started = null
      return
    }
    const CITIES = catalog.cities
    const EXPERIENCES = catalog.experiences
    const INTERIOR_QUERIES = pq.interior
    const EXPERIENCE_QUERIES = pq.experiences
    const interiorPools = new Map<InteriorKind, Promise<Photo[]>>(
      (Object.keys(INTERIOR_QUERIES) as InteriorKind[]).map((k) => [k, photoPool(INTERIOR_QUERIES[k])]),
    )
    const generic = photoPool(pq.generic)

    // Fetch in parallel, but allocate sequentially in a fixed city order so the
    // global usage counter (and therefore the result) is deterministic.
    const fetched = CITIES.map((c) =>
      Promise.all([photoPool(c.photoQueries), photoPool(c.stayQueries), interiorPools.get(c.interior)!, generic]),
    )
    const cities = (async () => {
      for (let i = 0; i < CITIES.length; i++) {
        const [place, stay, interior, gen] = await fetched[i]!
        assign(CITIES[i]!.city, { place, stay, interior, generic: gen })
      }
    })()

    const experiences = EXPERIENCES.map(async (e) => {
      const pool = await photoPool(EXPERIENCE_QUERIES[e.id] ?? [e.city])
      if (pool[0]) e.image = pool[0].src
      if (pool.length) e.images = pool.slice(0, 5).map((p) => p.src)
    })

    await Promise.allSettled([cities, ...experiences])
    photosReady.value = true
  })()
  return started
}

/** Dev helper: how often each photo is used (for checking distribution). */
export const photoUsage = (): ReadonlyMap<string, number> => usage

/** Single themed photo (hero banners etc.). */
export async function themedPhoto(queries: string[], index = 0): Promise<string | null> {
  const pool = await photoPool(queries)
  return pool[index % Math.max(1, pool.length)]?.src ?? null
}
