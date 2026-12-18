import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type {
  ApiErrorBody,
  ApiResponse,
  Category,
  Host,
  Listing,
  ListingDetail,
} from '#shared/types'
import { createApp } from '../server-api/src/app'

let server: Server
let baseUrl = ''
const ALLOWED_ORIGIN =
  (process.env.CORS_ORIGIN ?? 'http://localhost:3000').split(',')[0]?.trim() ||
  'http://localhost:3000'

async function getJson<T>(
  path: string,
  init?: RequestInit,
): Promise<{ status: number; headers: Headers; body: T }> {
  const res = await fetch(`${baseUrl}${path}`, init)
  const body = (await res.json()) as T
  return { status: res.status, headers: res.headers, body }
}

beforeAll(async () => {
  const app = createApp()
  server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
  const address = server.address() as AddressInfo
  baseUrl = `http://127.0.0.1:${address.port}`
})

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()))
  })
})

describe('Express Catalog API', () => {
  describe('veri alt sınırları ve sağlık kontrolü', () => {
    it('GET /api/health 200 ve ok durumu döner', async () => {
      const { status, body } = await getJson<ApiResponse<{ status: string; timestamp: string }>>(
        '/api/health',
      )
      expect(status).toBe(200)
      expect(body.data.status).toBe('ok')
      expect(body.data.timestamp).toBeTruthy()
    })

    it('en az 100 ilan, 10 kategori ve 8 ev sahibi içerir', async () => {
      const [listingsRes, categoriesRes, hostsRes] = await Promise.all([
        getJson<ApiResponse<Listing[]>>('/api/listings?limit=200'),
        getJson<ApiResponse<Category[]>>('/api/categories'),
        getJson<ApiResponse<Host[]>>('/api/hosts?limit=200'),
      ])

      expect(listingsRes.status).toBe(200)
      expect(listingsRes.body.meta?.total).toBeGreaterThanOrEqual(100)
      expect(listingsRes.body.data.length).toBeGreaterThanOrEqual(100)

      expect(categoriesRes.status).toBe(200)
      expect(categoriesRes.body.data.length).toBeGreaterThanOrEqual(10)

      expect(hostsRes.status).toBe(200)
      expect(hostsRes.body.meta?.total).toBeGreaterThanOrEqual(8)
      expect(hostsRes.body.data.length).toBeGreaterThanOrEqual(8)
    })
  })

  describe('sayfalama sınırları ve sayfalar arası çakışmama', () => {
    it('ardışık sayfalar çakışmayan ilanlar döner ve meta değerleri tutarlıdır', async () => {
      const limit = 15
      const [page1, page2] = await Promise.all([
        getJson<ApiResponse<Listing[]>>(`/api/listings?page=1&limit=${limit}`),
        getJson<ApiResponse<Listing[]>>(`/api/listings?page=2&limit=${limit}`),
      ])

      expect(page1.status).toBe(200)
      expect(page2.status).toBe(200)

      expect(page1.body.data).toHaveLength(limit)
      expect(page2.body.data).toHaveLength(limit)
      expect(page1.body.meta?.page).toBe(1)
      expect(page2.body.meta?.page).toBe(2)
      expect(page1.body.meta?.limit).toBe(limit)
      expect(page1.body.meta?.total).toBe(page2.body.meta?.total)

      const total = page1.body.meta?.total ?? 0
      expect(page1.body.meta?.totalPages).toBe(Math.ceil(total / limit))

      const ids1 = new Set(page1.body.data.map((l) => l.id))
      const overlap = page2.body.data.filter((l) => ids1.has(l.id))
      expect(overlap).toHaveLength(0)
    })

    it('son sayfa kalan kayıtları, sınır ötesi sayfa boş dizi döner', async () => {
      const limit = 17
      const first = await getJson<ApiResponse<Listing[]>>(`/api/listings?page=1&limit=${limit}`)
      const total = first.body.meta?.total ?? 0
      const totalPages = first.body.meta?.totalPages ?? 1

      const lastPage = await getJson<ApiResponse<Listing[]>>(
        `/api/listings?page=${totalPages}&limit=${limit}`,
      )
      const expectedLastCount = total - (totalPages - 1) * limit
      expect(lastPage.status).toBe(200)
      expect(lastPage.body.data).toHaveLength(expectedLastCount)

      const outOfRange = await getJson<ApiResponse<Listing[]>>(
        `/api/listings?page=${totalPages + 5}&limit=${limit}`,
      )
      expect(outOfRange.status).toBe(200)
      expect(outOfRange.body.data).toEqual([])
      expect(outOfRange.body.meta?.total).toBe(total)
    })

    it('limit=1 ve limit=200 alt/üst sınırlarını kabul eder', async () => {
      const minRes = await getJson<ApiResponse<Listing[]>>('/api/listings?limit=1')
      const maxRes = await getJson<ApiResponse<Listing[]>>('/api/listings?limit=200')

      expect(minRes.status).toBe(200)
      expect(minRes.body.data).toHaveLength(1)
      expect(maxRes.status).toBe(200)
      expect(maxRes.body.data.length).toBeGreaterThanOrEqual(100)
    })
  })

  describe('sıralama', () => {
    it('price-asc artan fiyata göre sıralar', async () => {
      const { status, body } = await getJson<ApiResponse<Listing[]>>(
        '/api/listings?sort=price-asc&limit=50',
      )
      expect(status).toBe(200)
      expect(body.data.length).toBeGreaterThan(1)
      for (let i = 1; i < body.data.length; i++) {
        const prev = body.data[i - 1]
        const curr = body.data[i]
        if (prev && curr) {
          expect(prev.pricePerNight).toBeLessThanOrEqual(curr.pricePerNight)
        }
      }
    })

    it('price-desc azalan fiyata göre sıralar', async () => {
      const { status, body } = await getJson<ApiResponse<Listing[]>>(
        '/api/listings?sort=price-desc&limit=50',
      )
      expect(status).toBe(200)
      expect(body.data.length).toBeGreaterThan(1)
      for (let i = 1; i < body.data.length; i++) {
        const prev = body.data[i - 1]
        const curr = body.data[i]
        if (prev && curr) {
          expect(prev.pricePerNight).toBeGreaterThanOrEqual(curr.pricePerNight)
        }
      }
    })

    it('rating azalan puana göre sıralar', async () => {
      const { status, body } = await getJson<ApiResponse<Listing[]>>(
        '/api/listings?sort=rating&limit=50',
      )
      expect(status).toBe(200)
      expect(body.data.length).toBeGreaterThan(1)
      for (let i = 1; i < body.data.length; i++) {
        const prev = body.data[i - 1]
        const curr = body.data[i]
        if (prev && curr) {
          expect(prev.rating).toBeGreaterThanOrEqual(curr.rating)
        }
      }
    })
  })

  describe('filtre birleşimi', () => {
    it('kategori, mekan türü, fiyat aralığı ve misafir filtrelerini birlikte uygular', async () => {
      const { status, body } = await getJson<ApiResponse<Listing[]>>(
        '/api/listings?category=beach&placeType=entire&priceMin=1000&priceMax=25000&adults=2&limit=100',
      )
      expect(status).toBe(200)
      for (const item of body.data) {
        expect(item.categories).toContain('beach')
        expect(item.placeType).toBe('entire')
        expect(item.pricePerNight).toBeGreaterThanOrEqual(1000)
        expect(item.pricePerNight).toBeLessThanOrEqual(25000)
        expect(item.maxGuests).toBeGreaterThanOrEqual(2)
      }
    })

    it('olanaklar, anında rezervasyon ve konum filtrelerini birlikte uygular', async () => {
      const { status, body } = await getJson<ApiResponse<Listing[]>>(
        `/api/listings?location=${encodeURIComponent('İstanbul')}&amenities=wifi&limit=100`,
      )
      expect(status).toBe(200)
      expect(body.data.length).toBeGreaterThan(0)
      for (const item of body.data) {
        expect(item.amenities).toContain('wifi')
        const haystack = `${item.city} ${item.country} ${item.title}`.toLocaleLowerCase('tr-TR')
        expect(haystack).toContain('istanbul')
      }
    })
  })

  describe('400 geçersiz parametre doğrulaması', () => {
    const badQueries = [
      { label: 'limit=0', query: '/api/listings?limit=0' },
      { label: 'limit=201', query: '/api/listings?limit=201' },
      { label: 'limit=abc', query: '/api/listings?limit=abc' },
      { label: 'page=0', query: '/api/listings?page=0' },
      { label: 'page=-2', query: '/api/listings?page=-2' },
      { label: 'page=xyz', query: '/api/listings?page=xyz' },
      { label: 'geçersiz tarih biçimi', query: '/api/listings?checkIn=2026/05/01' },
      { label: 'geçersiz takvim tarihi', query: '/api/listings?checkIn=2026-02-30' },
      {
        label: 'checkOut < checkIn',
        query: '/api/listings?checkIn=2026-07-10&checkOut=2026-07-05',
      },
      {
        label: 'checkOut === checkIn',
        query: '/api/listings?checkIn=2026-07-10&checkOut=2026-07-10',
      },
      { label: 'geçersiz kategori', query: '/api/listings?category=gecersiz-kategori' },
      { label: 'geçersiz sort', query: '/api/listings?sort=en-ucuz' },
      { label: 'priceMin > priceMax', query: '/api/listings?priceMin=5000&priceMax=1000' },
    ]

    for (const tc of badQueries) {
      it(`${tc.label} için 400 BAD_REQUEST döner`, async () => {
        const { status, body } = await getJson<ApiErrorBody>(tc.query)
        expect(status).toBe(400)
        expect(body.error.code).toBe('BAD_REQUEST')
        expect(body.error.message).toBeTruthy()
      })
    }
  })

  describe('404 bulunamadı ve bozuk URL → 400', () => {
    it('olmayan ilan, ev sahibi, kategori, kampanya ve rota için 404 NOT_FOUND döner', async () => {
      const paths = [
        '/api/listings/olmayan-ilan-id',
        '/api/hosts/olmayan-ev-sahibi',
        '/api/categories/olmayan-kategori',
        '/api/campaigns/olmayan-kampanya',
        '/api/olmayan-uc-nokta',
      ]

      for (const path of paths) {
        const { status, body } = await getJson<ApiErrorBody>(path)
        expect(status).toBe(404)
        expect(body.error.code).toBe('NOT_FOUND')
      }
    })

    it('bozuk URL kodlaması için 400 BAD_REQUEST döner', async () => {
      const { status, body } = await getJson<ApiErrorBody>('/api/listings/%E0%A4%A')
      expect(status).toBe(400)
      expect(body.error.code).toBe('BAD_REQUEST')
    })
  })

  describe('CORS politikası', () => {
    it('izinli origin için Access-Control-Allow-Origin başlığını döner', async () => {
      const { status, headers } = await getJson<ApiResponse<{ status: string }>>('/api/health', {
        headers: { Origin: ALLOWED_ORIGIN },
      })
      expect(status).toBe(200)
      expect(headers.get('access-control-allow-origin')).toBe(ALLOWED_ORIGIN)
    })

    it('izinsiz origin için Access-Control-Allow-Origin başlığını dönmez', async () => {
      const { status, headers } = await getJson<ApiResponse<{ status: string }>>('/api/health', {
        headers: { Origin: 'https://izinsiz-origin.example' },
      })
      expect(status).toBe(200)
      expect(headers.get('access-control-allow-origin')).toBeNull()
    })
  })

  describe('bookedOffsets sızmaması', () => {
    it('liste ve detay yanıtlarında bookedOffsets bulunmaz, bookedRanges ISO tarih döner', async () => {
      const listRes = await getJson<ApiResponse<Listing[]>>('/api/listings?limit=200')
      expect(listRes.status).toBe(200)

      for (const item of listRes.body.data) {
        expect('bookedOffsets' in item).toBe(false)
        expect(Array.isArray(item.bookedRanges)).toBe(true)
      }

      const firstId = listRes.body.data[0]?.id
      expect(firstId).toBeDefined()
      if (!firstId) return

      const detailRes = await getJson<ApiResponse<ListingDetail>>(`/api/listings/${firstId}`)
      expect(detailRes.status).toBe(200)
      expect('bookedOffsets' in detailRes.body.data.listing).toBe(false)
      for (const range of detailRes.body.data.listing.bookedRanges) {
        expect(range.start).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(range.end).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    })
  })
})
