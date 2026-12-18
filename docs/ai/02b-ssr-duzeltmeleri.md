# Görev 2b — SSR derleme düzeltmeleri

Yalnızca şu dosyaları oku ve düzenle:

1. `app/components/molecules/BaseModal.vue`: `npm run build` SSR'da `document.body` hatasıyla düşüyor (`watch` + `immediate`). `document`/`window` erişimi yalnızca istemcide ve mount sonrasında olsun; `open=true` ile mount edilince de çalışsın. Aynı anda iki modal açıkken biri kapanınca kaydırma kilidi bozulmasın, unmount'ta temizlensin.
2. `app/components/organisms/ListingsMap.vue`: satır 56'da TS18047 (`L` null olabilir). `!` veya `any` kullanmadan daralt. Dinamik import bitmeden bileşen sökülürse harita oluşturulmasın.
3. `app/components/organisms/modals/FiltersModal.vue`: `catalog.listings` artık sayfa açılışında tam değil. Modal açılınca `catalog.init()` çağır; histogram/min/max/adım `computed` olsun; katalog hazır değilken yükleme durumu göster, `Infinity`/`NaN` üretme; hata olursa tekrar dene.
4. Footer sayıları: `shared/types/index.ts` `CitySeed`'e isteğe bağlı `listingCount?: number`; `server-api/src/routes/catalog.ts` `/cities` yanıtı bu alanı doldursun; `app/components/organisms/AppFooter.vue` `catalog.listings` yerine bunu kullansın. Footer deneyimleri de `catalog.experiences` boşken bozulmasın: `catalog.initShell()` (`app/stores/catalog.ts`) deneyimleri de yüklesin.
