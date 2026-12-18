/**
 * Location-accurate photos from Wikimedia Commons (free licences, CORS-enabled API).
 * Results are cached in localStorage so the network is hit only on first load.
 */
import { reactive } from 'vue'

export interface Photo {
  /** ~960px thumbnail */
  src: string
  title: string
  author: string
  license: string
  /** Commons file page (for attribution) */
  page: string
}

const API = 'https://commons.wikimedia.org/w/api.php'
const CACHE_KEY = 'yuva:photos:v4'
const TTL = 7 * 24 * 3600 * 1000
const THUMB_WIDTH = 960
const MAX_CONCURRENCY = 6

/**
 * Content blocklist — checked against file title AND Commons categories.
 * e.g. "beach house interior" returns public-domain police-raid photos of Epstein's house;
 * those (and anything crime/court/violence related) must never reach a listing.
 */
const BLOCKED = /epstein|maxwell|\bpolice\b|\braid\b|\bcrimes?\b|murder|evidence|\bfbi\b|prison|\bjail|courtroom|courthouse|arrest|scandal|trump|weinstein|lawsuit|forensic|mugshot|\bweapons?\b|\bguns?\b|riot|funeral|cemetery|\bgraves?\b|nazi|massacre|disaster|fire damage|demolition|abandoned|derelict|homeless|nude|naked|erotic/i

/** Titles that are rarely good “listing” photos. */
const EXCLUDE = /\b(map|karte|harita|logo|flag|bayrak|coat of arms|seal|plan|diagram|satellite|nasa|iss\d|poster|stamp|pul|banknote|chart|svg|locator|aerial view of|screenshot)\b|\b1[6-9]\d\d\b/i

export { PLACEHOLDER } from '#shared/utils/placeholder'

/** url → photo metadata, used by the credits page and photo captions. */
export const photoCredits = reactive(new Map<string, Photo>())

// ---------------- cache ----------------
type CacheShape = Record<string, { at: number; photos: Photo[] }>
let cache: CacheShape | null = null
const getCache = (): CacheShape => {
  if (cache) return cache
  if (typeof localStorage === 'undefined') {
    cache = {}
    return cache
  }
  try {
    cache = JSON.parse(localStorage.getItem(CACHE_KEY) ?? '{}') as CacheShape
  } catch {
    cache = {}
  }
  return cache
}
const persist = (): void => {
  if (typeof localStorage === 'undefined' || !cache) return
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    /* quota — ignore */
  }
}

// ---------------- concurrency limiter ----------------
let active = 0
const queue: (() => void)[] = []
const limit = async <T>(fn: () => Promise<T>): Promise<T> => {
  if (active >= MAX_CONCURRENCY) await new Promise<void>((r) => queue.push(r))
  active++
  try {
    return await fn()
  } finally {
    active--
    queue.shift()?.()
  }
}

const stripHtml = (s: string): string => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

interface ApiPage {
  title: string
  imageinfo?: {
    thumburl?: string
    width: number
    height: number
    mime: string
    descriptionurl: string
    extmetadata?: Record<string, { value: string } | undefined>
  }[]
}

async function fetchQuery(query: string): Promise<Photo[]> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: '6',
    gsrlimit: '50',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiextmetadatafilter: 'Artist|LicenseShortName|Categories|ImageDescription',
    iiurlwidth: String(THUMB_WIDTH),
  })
  const res = await fetch(`${API}?${params}`)
  if (!res.ok) throw new Error(`Commons ${res.status}`)
  const json = (await res.json()) as { query?: { pages?: Record<string, ApiPage & { index?: number }> } }
  const pages = Object.values(json.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
  return pages
    .filter((p) => {
      const ii = p.imageinfo?.[0]
      return (
        ii?.thumburl &&
        ii.mime === 'image/jpeg' &&
        ii.width >= 1000 &&
        ii.width >= ii.height * 1.15 && // landscape only — matches card ratio
        ii.width <= ii.height * 2.2 && // skip ultra-wide panoramas
        !EXCLUDE.test(p.title) &&
        !BLOCKED.test(
          `${p.title} ${ii.extmetadata?.Categories?.value ?? ''} ${ii.extmetadata?.ImageDescription?.value ?? ''}`,
        )
      )
    })
    .map((p) => {
      const ii = p.imageinfo![0]!
      return {
        src: ii.thumburl!,
        title: p.title.replace(/^File:/, '').replace(/\.[a-z]+$/i, ''),
        author: stripHtml(ii.extmetadata?.Artist?.value ?? 'Bilinmiyor'),
        license: ii.extmetadata?.LicenseShortName?.value ?? 'Wikimedia Commons',
        page: ii.descriptionurl,
      }
    })
}

const inflight = new Map<string, Promise<Photo[]>>()

/** Photos for a single Commons search query (cached, deduped, rate-limited). */
export function searchPhotos(query: string): Promise<Photo[]> {
  const store = getCache()
  const hit = store[query]
  if (hit && Date.now() - hit.at < TTL) return Promise.resolve(hit.photos)
  const pending = inflight.get(query)
  if (pending) return pending
  const p = limit(() => fetchQuery(query))
    .then((photos) => {
      store[query] = { at: Date.now(), photos }
      persist()
      return photos
    })
    .catch(() => [] as Photo[])
    .finally(() => inflight.delete(query))
  inflight.set(query, p)
  return p
}

/** Union of several queries, de-duplicated, preserving relevance order (round-robin). */
export async function photoPool(queries: readonly string[]): Promise<Photo[]> {
  const lists = await Promise.all(queries.map(searchPhotos))
  const seen = new Set<string>()
  const out: Photo[] = []
  const max = Math.max(0, ...lists.map((l) => l.length))
  for (let i = 0; i < max; i++) {
    for (const l of lists) {
      const ph = l[i]
      if (ph && !seen.has(ph.src)) {
        seen.add(ph.src)
        out.push(ph)
      }
    }
  }
  out.forEach((ph) => photoCredits.set(ph.src, ph))
  return out
}

export function clearPhotoCache(): void {
  cache = {}
  persist()
}
