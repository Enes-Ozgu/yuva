# Görev 1 — Express API ve JSON veri

Rol: kıdemli geliştirici. Önce `AGENTS.md` oku. Yalnızca dosya araçlarını kullan; komut çalıştırma, alt ajan açma, soru sorma. Listelenmeyen dosyaya dokunma.

Oku: `server/data/listings.ts`, `server/data/services.ts`, `shared/types/index.ts`, `shared/utils/filter.ts`, `shared/utils/random.ts`, `shared/utils/date.ts`, `app/constants/catalog.ts` (ilk 22 satır), `app/services/api.ts`, `app/stores/catalog.ts`.

## Mimari karar

Katalog, `server-api/` altındaki bağımsız Express 5 uygulamasından gelir (port 3001, `API_PORT` ile değişir). Veri kaynağı `server-api/data/*.json`. JSON'lar mevcut seed koddan bir üretici betikle bir kez üretilir ve repoya girer. ESM, TypeScript, `tsx` ile çalışır. Paketler (express, cors, tsx ve tipleri) kurulu.

## Dosyalar

1. `server-api/scripts/seed.ts` ve `server-api/scripts/generate-data.ts`
   - `server/data/listings.ts` + `services.ts` içeriğini `seed.ts`'e taşı (yeni dosya yaz). Şehir başına ilan `rng.int(7, 8)` olsun (toplam ≥ 112).
   - `bookedRanges` JSON'da bugüne göre gün ofseti tutar: `bookedOffsets: { start: number; end: number }[]`. Başka hiçbir alan bugünün tarihine bağlı olmasın.
   - `generate-data.ts` şu dosyaları girintili JSON olarak yazar: `listings, hosts, reviews, experiences, services, cities, categories, campaigns, banners, photo-queries`.
   - `categories.json`: `app/constants/catalog.ts` CATEGORIES içeriği. `campaigns.json`: en az 5 özgün kampanya. `banners.json`: en az 3 banner.
2. `shared/types/index.ts` (yalnızca ekleme):
   - `Campaign { slug; title; subtitle; description; discountRate /* 0-1 */; icon; category: CategoryKey | null; cities: string[] }`
   - `Banner { id; title; text; cta; to; icon }`
   - `PageMeta` adını KULLANMA; `PaginationMeta { page; limit; total; totalPages }`, `ApiResponse<T> { data: T; meta?: PaginationMeta }`, `ApiErrorBody { error: { code: 'BAD_REQUEST' | 'NOT_FOUND' | 'INTERNAL'; message: string } }`
3. `server-api/src/`: `index.ts` (dinler), `app.ts` (`createApp()` döndürür, dinlemez — testler için), `repository.ts` (JSON'u okur, ofsetleri istek anında ISO tarihe çevirip `Listing` üretir), `http.ts` (`HttpError`, sorgu ayrıştırıcılar, 404 ve hata middleware'i), `routes/*.ts`.
4. `app/services/api.ts`: taban adres `useRuntimeConfig().public.apiBase`. `ApiResponse` zarfını burada aç. Mevcut metot adları ve dönüş tipleri korunur; `search(query, { page, limit })` ise `{ items: Listing[]; meta: PaginationMeta }` döner ve GET ile sorgu parametresi gönderir. Ek: `categories()`, `campaigns()`, `campaign(slug)`, `banners()`. Hata durumunda `ApiError` (status, code, message) fırlat.
5. `app/stores/catalog.ts`: `search(query, opts = { page: 1, limit: 100 })` → `{ items, meta }`. Ayrıca bunu çağıran iki sayfada en küçük değişiklik: `app/pages/index.vue` ve `app/pages/s.vue` içindeki `useAsync(() => catalog.search(...))` çağrısı `.then((r) => r.items)` alsın.

## Uçlar (hepsi GET, `/api` altında)

`/health` · `/listings` · `/listings/price-histogram` · `/listings/:id` · `/listings/:id/similar` · `/listings/:id/reviews` · `/categories` · `/categories/:key` · `/hosts` · `/hosts/:id` · `/experiences` · `/experiences/:id` · `/reviews` · `/cities` · `/services` · `/campaigns` · `/campaigns/:slug` · `/banners` · `/suggestions?q=` · `/photo-queries`

- `/listings`: `location, checkIn, checkOut, adults, children, pets, category, campaign, placeType, priceMin, priceMax, bedrooms, beds, baths, amenities` (virgüllü)`, propertyTypes` (virgüllü)`, instantBook, superhost, guestFavorite, hostId, sort, page=1, limit=20`. `filterListings` yeniden kullanılır. `campaign` kampanyanın kategori/şehirlerine göre süzer.
- `/reviews` ve `/listings/:id/reviews`: `page, limit, sort=newest|highest|lowest`. `/experiences`: `city, category, sort=price-asc|price-desc|rating, page, limit`.
- `limit` 1–200 arası tam sayı, `page` ≥ 1; geçersiz sayı, tarih, kategori veya sort → 400 `BAD_REQUEST`. Bulunamayan kayıt veya uç → 404 `NOT_FOUND`. Beklenmeyen hata → 500 `INTERNAL`, ayrıntı istemciye sızmaz.
- Liste dönen sayfalanabilir uçlar `meta` içerir. Yanıt gövdeleri `ApiResponse<T>` ile tiplidir.
- CORS yalnızca `CORS_ORIGIN` (varsayılan `http://localhost:3000`, virgülle çoklu). `x-powered-by` kapalı. Yazma ucu yok.

Son mesajında değişen dosyaları ve emin olmadığın noktaları en çok 15 satırda yaz.
