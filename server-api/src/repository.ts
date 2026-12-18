import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import type {
  Banner,
  Campaign,
  Category,
  CitySeed,
  Experience,
  Host,
  Listing,
  PhotoQueries,
  Review,
  Service,
} from '#shared/types'
import { addDays, today } from '#shared/utils/date'

export interface BookedOffset {
  start: number
  end: number
}

export type ListingRecord = Omit<Listing, 'bookedRanges'> & {
  bookedOffsets: BookedOffset[]
}

interface RawCatalogData {
  listings: ListingRecord[]
  hosts: Host[]
  reviews: Review[]
  experiences: Experience[]
  services: Service[]
  cities: CitySeed[]
  categories: Category[]
  campaigns: Campaign[]
  banners: Banner[]
  photoQueries: PhotoQueries
}

const DEFAULT_DATA_DIR = fileURLToPath(new URL('../data', import.meta.url))

function readJson<T>(dir: string, filename: string): T {
  const raw = readFileSync(join(dir, filename), 'utf-8')
  return JSON.parse(raw) as T
}

function hydrateListing(record: ListingRecord, baseDate: string): Listing {
  const { bookedOffsets, ...rest } = record
  return {
    ...rest,
    bookedRanges: bookedOffsets.map((o) => ({
      start: addDays(baseDate, o.start),
      end: addDays(baseDate, o.end),
    })),
  }
}

export interface CatalogRepository {
  getListings: () => Listing[]
  getListing: (id: string) => Listing | undefined
  getHosts: () => Host[]
  getHost: (id: string) => Host | undefined
  getReviews: () => Review[]
  getReviewsByListing: (listingId: string) => Review[]
  getExperiences: () => Experience[]
  getExperience: (id: string) => Experience | undefined
  getServices: () => Service[]
  getCities: () => CitySeed[]
  getCategories: () => Category[]
  getCategory: (key: string) => Category | undefined
  getCampaigns: () => Campaign[]
  getCampaign: (slug: string) => Campaign | undefined
  getBanners: () => Banner[]
  getPhotoQueries: () => PhotoQueries
}

export function createRepository(dataDir = DEFAULT_DATA_DIR): CatalogRepository {
  let cache: RawCatalogData | null = null

  const load = (): RawCatalogData => {
    if (cache) return cache
    cache = {
      listings: readJson<ListingRecord[]>(dataDir, 'listings.json'),
      hosts: readJson<Host[]>(dataDir, 'hosts.json'),
      reviews: readJson<Review[]>(dataDir, 'reviews.json'),
      experiences: readJson<Experience[]>(dataDir, 'experiences.json'),
      services: readJson<Service[]>(dataDir, 'services.json'),
      cities: readJson<CitySeed[]>(dataDir, 'cities.json'),
      categories: readJson<Category[]>(dataDir, 'categories.json'),
      campaigns: readJson<Campaign[]>(dataDir, 'campaigns.json'),
      banners: readJson<Banner[]>(dataDir, 'banners.json'),
      photoQueries: readJson<PhotoQueries>(dataDir, 'photo-queries.json'),
    }
    return cache
  }

  return {
    getListings: () => {
      const baseDate = today()
      return load().listings.map((rec) => hydrateListing(rec, baseDate))
    },
    getListing: (id: string) => {
      const rec = load().listings.find((l) => l.id === id)
      return rec ? hydrateListing(rec, today()) : undefined
    },
    getHosts: () => load().hosts,
    getHost: (id: string) => load().hosts.find((h) => h.id === id),
    getReviews: () => load().reviews,
    getReviewsByListing: (listingId: string) => load().reviews.filter((r) => r.listingId === listingId),
    getExperiences: () => load().experiences,
    getExperience: (id: string) => load().experiences.find((e) => e.id === id),
    getServices: () => load().services,
    getCities: () => load().cities,
    getCategories: () => load().categories,
    getCategory: (key: string) => load().categories.find((c) => c.key === key),
    getCampaigns: () => load().campaigns,
    getCampaign: (slug: string) => load().campaigns.find((c) => c.slug === slug),
    getBanners: () => load().banners,
    getPhotoQueries: () => load().photoQueries,
  }
}

export const repository = createRepository()
