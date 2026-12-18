# Görev 3b — Hidrasyon uyuşmazlıkları ve harita karoları

Tarayıcı testinde her SSR sayfasında "Hydration completed but contains mismatches" hatası görüldü. Ölçülen kök nedenler:

1. **Erken çalışan istemci verisi.** `app:mounted`, `await useAsyncData` kullanan sayfaların (Suspense) hidrasyonu bitmeden çalışıyor; fotoğraflar, localStorage ve oturum ilk render'ı değiştiriyor. `app/composables/useAfterHydration.ts` ve `app/plugins/02.session.client.ts`, hidrasyon varsa `app:suspense:resolve` kancasını (bir kez) kullansın. Hidrasyon sonrası kaydedilen geç çağrılar hemen çalışsın.
2. **Header, sayfadan önce render oluyor.** `AppHeader` arama metnini store'dan okuyor; sayfa store'u URL'den sonra dolduruyor. Arama store'unu URL'den dolduran tek yer, render öncesi çalışan evrensel bir global middleware olsun: `app/middleware/search-query.global.ts` (yalnızca `search`, `home`, `listing`, `checkout`/`book` rotaları; aynı rota içindeki sorgu değişiminde de). Sayfalardaki çift `hydrateFromRoute` çağrılarını kaldır; `s.vue`'daki filtre/sıralama/sayfa ayrıştırmasını da store'a (`stores/search.ts`) taşı.
3. `ListingsMap.vue`: CARTO karoları "API KEY REQUIRED" basıyor. `https://tile.openstreetmap.org/{z}/{x}/{y}.png` kullan; atıf: `&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıda bulunanlar`; `subdomains` kalksın.

Yalnızca gereken dosyaları oku. Son mesaj en çok 8 satır.

## Ek maddeler (3. aşama tarayıcı testi)

4. `AuthModal.vue`: `interface AuthFormState extends Record<string, unknown>` satırından `extends Record<string, unknown>` kalksın. TS2345'in kalan tek nedeni bu; kopyada denendi, tip kontrolü ve derleme geçti. **Önce bunu yap.**
5. `AppHeader.vue`: ana sayfada büyük arama açıkken header taşıyor. Ölçüm: 768 px'te içerik 821 px, 1024 px'te 1082 px. Sekmeler `lg` altında ikon olmadan ve dar aralıkla, `lg`–`xl` arasında küçük aralıkla gösterilsin; "Ev Sahipliği Yapın" bağlantısı büyük arama açıkken yalnızca `xl` ve üstünde görünsün. 768, 1024 ve 1280 px'te yatay kaydırma olmamalı.
