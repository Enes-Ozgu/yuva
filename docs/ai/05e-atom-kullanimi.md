# Görev 5e — Breadcrumb ve kullanılmayan atomlar

1. `Breadcrumb.vue`: sabit `/account-settings` bağlantısı kalksın; `items: { label: string; to?: string }[]` prop'u alsın, son öğe `aria-current="page"` olsun. Tüm kullananlar güncellensin, görünüm değişmesin.
2. `BaseSelect`, `BaseTextarea`, `SkeletonBox`, `BaseTag` hiçbir yerde kullanılmıyor. Aynı işi yapan ham öğelerin yerine kullan:
   - `BaseSelect`: `iletisim.vue` konu, `s.vue` ve `kategori/[key].vue` ve `kampanyalar/[slug].vue` sıralama seçimi
   - `BaseTextarea`: `iletisim.vue`, `ReviewModal.vue`, `checkout.vue` mesaj alanı
   - `SkeletonBox`: `ListingGrid.vue` ve `checkout.vue` yükleme görünümü
   - `BaseTag`: `checkout.vue` ve `account-settings/addresses.vue` "Varsayılan" etiketi, kampanya indirim etiketi
   Davranış, erişilebilir adlar (`label`/`aria-*`), `maxlength` ve `v-model` korunmalı; gerekiyorsa atoma eksik prop'u ekle.

Başka dosya değiştirme. Son mesaj en çok 6 satır.
