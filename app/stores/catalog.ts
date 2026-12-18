import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { CitySeed, Experience, Host, ID, Listing, PaginationMeta, PhotoQueries, Service } from '#shared/types'
import { api, type SearchListingsQuery, type SearchOptions } from '~/services/api'

/**
 * Katalog store'u — yerel API'den (/api/*) gelen ilan, ev sahibi, deneyim, şehir ve hizmet verisinin
 * istemcideki önbelleği. Uygulama açılırken `init()` bir kez çağrılır (plugins/01.init.client.ts).
 * Arama sonuçları da buradaki reaktif nesnelere bağlanır; böylece sonradan yüklenen fotoğraflar
 * her sayfaya otomatik yansır.
 */
export const useCatalogStore = defineStore('catalog', () => {
  const listingsById = ref<Record<ID, Listing>>({})
  const hostsById = ref<Record<ID, Host>>({})
  const experiences = ref<Experience[]>([])
  const cities = ref<CitySeed[]>([])
  const services = ref<Service[]>([])
  const photoQueries = ref<PhotoQueries | null>(null)
  const ready = ref(false)
  const error = ref<string | null>(null)

  const listings = computed(() => Object.values(listingsById.value))

  let loading: Promise<void> | null = null
  function init(): Promise<void> {
    loading ??= (async () => {
      try {
        const [ls, hs, xs, cs, ss, pq] = await Promise.all([
          api.listings(),
          api.hosts(),
          api.experiences(),
          api.cities(),
          api.services(),
          api.photoQueries(),
        ])
        upsertListings(ls)
        hostsById.value = Object.fromEntries(hs.map((h) => [h.id, h]))
        experiences.value = xs
        cities.value = cs
        services.value = ss
        photoQueries.value = pq
        ready.value = true
      } catch (e) {
        error.value = e instanceof Error ? e.message : String(e)
        loading = null
      }
    })()
    return loading
  }

  /** API'den gelen ilanları önbelleğe yazar, önbellekteki (fotoğrafı yüklenmiş) reaktif nesneleri döndürür. */
  function upsertListings(items: Listing[]): Listing[] {
    return items.map((l) => {
      const existing = listingsById.value[l.id]
      if (existing) return existing
      listingsById.value[l.id] = l
      return listingsById.value[l.id]!
    })
  }

  const getListing = (id: ID): Listing | undefined => listingsById.value[id]
  const getHost = (id: ID): Host | undefined => hostsById.value[id]
  const getExperience = (id: ID): Experience | undefined => experiences.value.find((e) => e.id === id)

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
    return { ...res, listing: listing! }
  }

  async function similar(id: ID): Promise<Listing[]> {
    return upsertListings(await api.similar(id))
  }

  return {
    listingsById,
    listings,
    experiences,
    cities,
    services,
    photoQueries,
    ready,
    error,
    init,
    upsertListings,
    getListing,
    getHost,
    getExperience,
    search,
    detail,
    similar,
  }
})
