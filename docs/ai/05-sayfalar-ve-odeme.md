# Görev 5 — Eksik sayfalar, pencereler ve çok adımlı ödeme

Önce `AGENTS.md` oku. Yalnızca dosya araçları. Mevcut atom/molecule'leri (`FormField`, `BaseInput`, `StepIndicator`, `PaginationNav`, `EmptyState`, `ErrorState`, `RatingInput`) ve `useFormValidation`'ı kullan. Silinecekleri `SİL:` ile listele.

## A. Katalog sayfaları (SSR, `useAsyncData`, `usePageSeo`)

- `pages/kampanyalar/index.vue`, `pages/kampanyalar/[slug].vue`: kampanya bilgisi + `campaign` parametresiyle sayfalanan ilanlar. İndirim oranı yalnızca bilgi etiketi değildir: kampanya sayfasından gidilen ilan `?campaign=slug` taşır ve `priceBreakdown` indirimi ayrı satırda uygular; sepet kaleminde `campaignSlug` saklanır. İlan kampanyaya uygun değilse indirim uygulanmaz.
- `pages/kategori/[key].vue`: filtre, sıralama, sayfalama; bilinmeyen kategori 404.
- Footer ve kullanıcı menüsüne bağlantılar.

## B. Kimlik (`layout: 'auth'`, `middleware: 'guest'`, CSR)

- `pages/register.vue`: ad, soyad, e-posta, şifre, şifre tekrar, koşullar onayı.
- `pages/forgot-password.vue`: hesabın var olup olmadığını açığa vurmayan tek tip başarı mesajı.
- `login.vue` ve `AuthModal` bu sayfalara bağlanır; `redirect` korunur.

## C. Ödeme (`layout: 'checkout'`, CSR)

- `pages/checkout.vue`, `middleware: ['auth', 'cart-not-empty']`; adımlar `?step=adres|teslimat|odeme` (URL'de; önceki adım geçersizse sonrakine geçilemez).
  1. **Adres:** kayıtlı adres seç veya `AddressModal` ile ekle.
  2. **Teslimat (konaklama karşılığı "giriş tercihi"):** akıllı kilit, ev sahibi karşılar, resepsiyon; tahmini varış saati; ev sahibine mesaj.
  3. **Ödeme (simülasyon):** kart sahibi, numara (biçimleme, Luhn), son kullanma (geçmiş olamaz), CVV. "Test kartı doldur" düğmesi `4242 4242 4242 4242`. Üstte "gerçek ödeme alınmaz, gerçek kart girmeyin" uyarısı. Kart verisi yalnızca bileşen belleğinde kalır; siparişe yalnızca `cardLast4` yazılır, loglanmaz.
- Gönderim çift tıklamaya dayanıklı. Başarıda `pages/order-confirmation/[id].vue` (`id` = `checkoutId`): onay kodları, özet, adres, seyahatlere bağlantı. `replace` ile gidilir.
- `Order` tipine `checkoutId`, `addressId`, adres anlık kopyası, `checkInPreference`, `cardLast4` eklenir; `firestore.rules` alan doğrulaması güncellenir.
- `book/[id].vue` kendi ödeme akışını bırakır: tarih/misafir onayından sonra kalemi sepete ekleyip `/checkout`'a gider. `cart.vue` düğmesi `/checkout`'a gider.

## D. Hesap (`layout: 'account'`, `middleware: 'auth'`)

- `account-settings/addresses.vue`: liste, ekle, düzenle, sil, varsayılan yap.
- `account-settings/reviews.vue`: yorumlarım (düzenle, sil) ve yorum bekleyen konaklamalar.
- `trips/[id].vue`: tamamlanan konaklamada "Yorum yaz". İlan detayındaki yorumlar = Express yorumları + `reviews` store'undan kullanıcı yorumları.
- `notifications.vue`, `trips/index.vue`, `wishlists/index.vue`: `layout: 'account'`. Hesap menüsünde bağlantıları var, şu an tıklayınca menü kayboluyor. `AccountNav`'a adresler ve yorumlar eklensin.

## E. Bilgi sayfaları (SSG, kendi dosyaları)

`hakkimizda`, `iletisim` (doğrulamalı form; gönderim simülasyonu, bunu açıkça yaz), `gizlilik`, `iade-kosullari`, `kullanim-kosullari`. SSS mevcut `help.vue`. Metinler özgün ve projenin gerçek davranışına uygun (Firebase + localStorage). Eski `/info/gizlilik`, `/info/kosullar`, `/info/iptal-secenekleri` `routeRules.redirect` ile yenilere gider ve INFO_PAGES'ten çıkar. `routeRules` ve footer güncellenir.

## F. Pencereler (organism)

- `modals/AddressModal.vue`: ekle/düzenle; telefon, posta kodu (5 hane) doğrulaması.
- `modals/QuickViewModal.vue`: galeri, fiyat, özellikler, "İlana git"; `ListingCard` `quick-view` emit'i ile açılır.
- `MobileMenuDrawer.vue`: mobil header'da menü düğmesi; gezinme, hesap, kampanya bağlantıları; Escape, odak yönetimi.
- `modals/ReviewModal.vue`: puan + metin doğrulaması.

Son mesaj: `SİL:` listesi, değişen dosyalar, riskler.
