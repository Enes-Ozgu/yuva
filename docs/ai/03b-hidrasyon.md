# Görev 3b — Hidrasyon uyuşmazlıkları ve harita karoları

Tarayıcı testinde her SSR sayfasında "Hydration completed but contains mismatches" hatası görüldü. Ölçülen kök nedenler:

1. **Erken çalışan istemci verisi.** `app:mounted`, `await useAsyncData` kullanan sayfaların (Suspense) hidrasyonu bitmeden çalışıyor; fotoğraflar, localStorage ve oturum ilk render'ı değiştiriyor. `app/composables/useAfterHydration.ts` ve `app/plugins/02.session.client.ts`, hidrasyon varsa `app:suspense:resolve` kancasını (bir kez) kullansın. Hidrasyon sonrası kaydedilen geç çağrılar hemen çalışsın.
2. **Header, sayfadan önce render oluyor.** `AppHeader` arama metnini store'dan okuyor; sayfa store'u URL'den sonra dolduruyor. Arama store'unu URL'den dolduran tek yer, render öncesi çalışan evrensel bir global middleware olsun: `app/middleware/search-query.global.ts` (yalnızca `search`, `home`, `listing`, `checkout`/`book` rotaları; aynı rota içindeki sorgu değişiminde de). Sayfalardaki çift `hydrateFromRoute` çağrılarını kaldır; `s.vue`'daki filtre/sıralama/sayfa ayrıştırmasını da store'a (`stores/search.ts`) taşı.
3. `ListingsMap.vue`: CARTO karoları "API KEY REQUIRED" basıyor. `https://tile.openstreetmap.org/{z}/{x}/{y}.png` kullan; atıf: `&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıda bulunanlar`; `subdomains` kalksın.

Yalnızca gereken dosyaları oku. Son mesaj en çok 8 satır.
