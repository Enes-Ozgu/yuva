# Görev 2 — SSR / SSG / CSR ve SEO

Önce `AGENTS.md` oku. Yalnızca dosya araçları. Listelenmeyen dosyaya dokunma, yeni paket ekleme.

## Mimari karar

`ssr: false` kalkar. Kullanıcı durumu (localStorage, Firebase) yalnızca istemcidedir ve SSR/SSG sayfasında hidrasyon bittikten sonra yüklenir; CSR sayfasında hemen yüklenir. Katalog verisi SSR sırasında Express'ten çekilir, Pinia payload'ı ile istemciye taşınır.

## Dosyalar

1. `nuxt.config.ts`: `ssr: false` satırını ve açıklamasını sil. `app.pageTransition = { name: 'page', mode: 'out-in' }`. `routeRules`:
   - SSR (varsayılan; açıkça `{ ssr: true }`): `/`, `/s`, `/all`, `/services`, `/rooms/**`, `/experiences`, `/experiences/**`, `/users/show/**`
   - SSG `{ prerender: true }`: `/help`, `/host`, `/sitemap`, ve `app/constants/pages.ts` INFO_PAGES içindeki her slug için `/info/<slug>` (diziyi config'e import edip `Object.fromEntries` ile üret)
   - CSR `{ ssr: false }`: `/cart`, `/book/**`, `/login`, `/credits`, `/wishlists`, `/wishlists/**`, `/trips`, `/trips/**`, `/inbox`, `/notifications`, `/account-settings`, `/account-settings/**`, `/become-a-host`
   - `nitro.prerender.crawlLinks: false`
2. `app/assets/css/main.css`: `.page-enter-active` vb. kısa opaklık geçişi; `prefers-reduced-motion` ile kapalı.
3. `app/composables/useAfterHydration.ts` (yeni): `useAfterHydration(fn)`. Sunucuda hiçbir şey yapmaz. İstemcide `nuxtApp.isHydrating && nuxtApp.payload.serverRendered` ise `fn`'i bir kez `app:mounted` kancasında, değilse hemen çalıştırır.
4. `app/composables/usePersisted.ts`: ref `initial` ile başlar; localStorage okuması `useAfterHydration` içinde yapılır; okumadan önce yazma olmaz. `initial` nesneleri klonlanır. Sunucuda watch kurulmaz.
5. `app/plugins/01.init.client.ts` yerine iki eklenti:
   - `01.catalog.ts` (evrensel): `await catalog.initShell()`; hata uygulamayı düşürmez, `catalog.error`'a yazılır.
   - `02.session.client.ts`: CSR başlangıcında `await auth.init()`; hidrasyon varsa `app:mounted` sonrası çalıştır ve bekletme. `hydratePhotos()` her durumda `app:mounted` sonrası çağrılır.
6. `app/stores/catalog.ts`:
   - `initShell()`: cities, categories, campaigns, banners (footer ve menüler için); payload'da varsa yeniden çekmez.
   - `init()` (tam katalog: ilanlar, ev sahipleri, deneyimler, hizmetler, photoQueries) tembel ve tek seferlik kalır. Çağıranlar: `hydratePhotos()` ve katalog nesnesine senkron erişen CSR sayfaları.
   - `upsertListings` mevcut kaydın yüklenmiş fotoğraflarını korur. Modül düzeyinde paylaşılan durum olmaz (SSR istekleri arasında sızar); `loading` sözü store içinde kalır.
7. `app/composables/useCatalogReady.ts` (yeni): `await catalog.init()` yapar, `{ ready, error, retry }` döner. CSR'da `catalog.getListing` vb. senkron kullanan sayfalara ekle: `cart`, `book/[id]`, `wishlists/*`, `trips/*`, `inbox`.
8. `app/composables/usePageSeo.ts` (yeni): `usePageSeo({ title, description, image?, type? })` (değerler getter olabilir) → `useSeoMeta` ile title, description, ogTitle, ogDescription, ogType, ogImage, ogLocale `tr_TR`, ogSiteName `Yuva`, twitterCard. `app.vue` içindeki başlık mantığı `titleTemplate` ile çakışmasın, çift ` - Yuva` oluşmasın.
9. SSR sayfaları: `index, s, all, services, experiences/index, experiences/[id], rooms/[id]/index, rooms/[id]/photos, users/show/[id]`:
   - `useAsync` yerine `await useAsyncData(key, fn, { watch })`; anahtar rota/filtreye göre benzersiz. Sonuç `catalog`'daki reaktif nesnelere bağlanır (id listesi döndürüp store'dan `computed` ile oku) ki sonradan gelen fotoğraflar görünsün.
   - Bulunamayan ilan/deneyim/ev sahibi: `throw createError({ statusCode: 404, statusMessage, fatal: true })`.
   - Yükleme iskeleti, hata + "Tekrar dene" (`refresh`) ve boş durum.
   - `index` ve `s`: gerçek sunucu sayfalaması. `index` "Daha fazla göster" ile sonraki sayfayı ekler (limit 20). `s` sayfa numaralı gezinme (`?page=`, limit 18); filtre, sıralama ve sayfa URL'de durur, filtre değişince 1. sayfaya döner. Harita o sayfanın ilanlarını gösterir.
   - Kullanıcıya bağlı yan etkiler (`trackView`) `onMounted` içinde.
10. SSG sayfaları (`help, host, sitemap, info/[slug]`): `usePageSeo`; `host.vue` ihtiyacı olan verileri `useAsyncData` ile çeker.
11. Hidrasyon güvenliği: `components/organisms/ListingsMap.vue` leaflet'i üst düzeyde import etmesin, `onMounted` içinde dinamik import etsin (tipler `import type`). `organisms/modals/ShareModal.vue` ve `pages/inbox.vue` içindeki `window` yalnızca istemci tarafında okunsun. `services/photos.ts` içindeki modül düzeyi localStorage okuması tembel olsun.
12. `app/error.vue` (yeni): 404 ve genel hata için Türkçe ekran, `clearError({ redirect: '/' })` ve "Tekrar dene". Store ve katalog verisine bağımlı olmasın. `useAsync` kullanan yer kalmazsa `app/composables/useAsync.ts` dosyasının içini boşaltma, bana söyle.

Tüm herkese açık sayfalarda `usePageSeo` bulunmalı. Son mesaj: değişen dosyalar ve riskli noktalar, en çok 15 satır.

## Görev 1 incelemesinden düzeltmeler (bu görevde yap)

- `server-api/src/http.ts` `errorMiddleware`: Express'in ürettiği 4xx hatalar (ör. bozuk URL kodlaması, `status`/`statusCode` 400–499) 500 değil 400 `BAD_REQUEST` dönsün. 500'ler `console.error` ile loglansın, istemciye ayrıntı gitmesin.
- `/listings/:id/similar` en çok 8 ilan döndürsün.
- `shared/utils/placeholder.ts`: gömülü data URI yerine `PLACEHOLDER = '/placeholder.svg'`; aynı çizimi `public/placeholder.svg` olarak ekle (JSON ve SSR payload küçülür; JSON'u ben yeniden üreteceğim).
