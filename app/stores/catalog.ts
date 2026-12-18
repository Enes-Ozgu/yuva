import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  Banner,
  Campaign,
  Category,
  CitySeed,
  Experience,
  Host,
  ID,
  Listing,
  PaginationMeta,
  PhotoQueries,
  Service,
} from '#shared/types'
import { PLACEHOLDER } from '#shared/utils/placeholder'
import { api, type SearchListingsQuery, type SearchOptions } from '~/services/api'

/**
 * Katalog store'u — Express API'den (/api/*) gelen ilan, ev sahibi, deneyim, şehir ve hizmet verisinin
 * önbelleği. SSR sırasında `initShell()` kabuk verisini çeker ve Pinia payload'ı ile istemciye taşır.
 * Tam katalog (`init()`) tembel ve tek seferliktir.
 */
export const useCatalogStore = defineStore('catalog', () => {
  const listingsById = ref<Record<ID, Listing>>({})
  const hostsById = ref<Record<ID, Host>>({})
  const experiences = ref<Experience[]>([])
  const cities = ref<CitySeed[]>([])
  const categories = ref<Category[]>([])
  const campaigns = ref<Campaign[]>([])
  const banners = ref<Banner[]>([])
  const services = ref<Service[]>([])
  const photoQueries = ref<PhotoQueries | null>(null)
  const shellReady = ref(false)
  const ready = ref(false)
  const error = ref<string | null>(null)

  const listings = computed(() => Object.values(listingsById.value))

  let shellLoading: Promise<void> | null = null
  function initShell(): Promise<void> {
    if (shellReady.value || (cities.value.length > 0 && experiences.value.length > 0)) {
      shellReady.value = true
      return Promise.resolve()
    }
    shellLoading ??= (async () => {
      try {
        const [cs, cats, cmps, bns, xs] = await Promise.all([
          api.cities(),
          api.categories(),
          api.campaigns(),
          api.banners(),
          api.experiences(),
        ])
        cities.value = cs
        categories.value = cats
        campaigns.value = cmps
        banners.value = bns
        upsertExperiences(xs)
        shellReady.value = true
        error.value = null
      } catch (e) {
        error.value = e instanceof Error ? e.message : String(e)
        shellLoading = null
      }
    })()
    return shellLoading
  }

  let loading: Promise<void> | null = null
  function init(): Promise<void> {
    if (ready.value) return Promise.resolve()
    loading ??= (async () => {
      try {
        const [ls, hs, xs, cs, ss, pq] = await Promise.all([
          api.listings(),
          api.hosts(),
          api.experiences(),
          cities.value.length ? Promise.resolve(cities.value) : api.cities(),
          api.services(),
          api.photoQueries(),
        ])
        upsertListings(ls)
        hs.forEach((h) => upsertHost(h))
        upsertExperiences(xs)
        cities.value = cs
        upsertServices(ss)
        photoQueries.value = pq
        ready.value = true
        error.value = null
      } catch (e) {
        error.value = e instanceof Error ? e.message : String(e)
        loading = null
      }
    })()
    return loading
  }

  /** API'den gelen ilanları önbelleğe yazar; mevcut kaydın yüklenmiş fotoğraflarını korur. */
  function upsertListings(items: Listing[]): Listing[] {
    return items.map((l) => {
      const existing = listingsById.value[l.id]
      if (existing) {
        const hasLoadedPhotos = existing.images.some((src) => src !== PLACEHOLDER)
        const images = hasLoadedPhotos ? existing.images : l.images
        Object.assign(existing, l, { images })
        return existing
      }
      listingsById.value[l.id] = l
      return listingsById.value[l.id]!
    })
  }

  function upsertHost(host: Host): Host {
    const existing = hostsById.value[host.id]
    if (existing) {
      Object.assign(existing, host)
      return existing
    }
    hostsById.value[host.id] = host
    return hostsById.value[host.id]!
  }

  function upsertExperiences(items: Experience[]): Experience[] {
    return items.map((e) => {
      const existing = experiences.value.find((x) => x.id === e.id)
      if (existing) {
        const image = existing.image !== PLACEHOLDER ? existing.image : e.image
        const hasLoadedImages = existing.images.some((src) => src !== PLACEHOLDER)
        const images = hasLoadedImages ? existing.images : e.images
        Object.assign(existing, e, { image, images })
        return existing
      }
      experiences.value.push(e)
      return experiences.value[experiences.value.length - 1]!
    })
  }

  function upsertServices(items: Service[]): Service[] {
    return items.map((s) => {
      const existing = services.value.find((x) => x.id === s.id)
      if (existing) {
        const image = existing.image !== PLACEHOLDER ? existing.image : s.image
        Object.assign(existing, s, { image })
        return existing
      }
      services.value.push(s)
      return services.value[services.value.length - 1]!
    })
  }

  const getListing = (id: ID): Listing | undefined => listingsById.value[id]
  const getHost = (id: ID): Host | undefined => hostsById.value[id]
  const getExperience = (id: ID): Experience | undefined => experiences.value.find((e) => e.id === id)
  const getCampaign = (slug: string): Campaign | undefined => campaigns.value.find((c) => c.slug === slug)

  /** GET /api/listings */
  async function search(
    query: SearchListingsQuery,
    opts: SearchOptions = { page: 1, limit: 100 },
  ): Promise<{ items: Listing[]; meta: PaginationMeta }> {
    const res = await api.search(query, opts)
    return { items: upsertListings(res.items), meta: res.meta }
  }

  async function detail(id: ID) {
    const res = await api.listing(id)
    const [listing] = upsertListings([res.listing])
    const host = upsertHost(res.host)
    return { ...res, listing: listing!, host }
  }

  async function similar(id: ID): Promise<Listing[]> {
    return upsertListings(await api.similar(id))
  }

  return {
    listingsById,
    hostsById,
    listings,
    experiences,
    cities,
    categories,
    campaigns,
    banners,
    services,
    photoQueries,
    shellReady,
    ready,
    error,
    initShell,
    init,
    upsertListings,
    upsertHost,
    upsertExperiences,
    upsertServices,
    getListing,
    getHost,
    getExperience,
    getCampaign,
    search,
    detail,
    similar,
  }
})
