# Görev 5b — Sayfa ve ödeme düzeltmeleri

Yalnızca bunları düzelt:

1. **Tip hatası (TS2769), dört dosya:** `AuthModal.vue:24`, `forgot-password.vue:20`, `login.vue:11`, `register.vue:24`. `computed<Record<string, string>>(() => koşul ? { redirect } : {})` içinde boş dal `redirect?: undefined` olarak çıkarılıyor. Aynı kod dört yerde tekrarlanıyor; `app/composables/useAuthRedirect.ts` yaz: `{ target: ComputedRef<string>, query: ComputedRef<Record<string, string>> }`. Boş sonuç tipli bir nesneyle kurulsun; tip zorlaması yok.
2. **Güvenli yönlendirme:** `startsWith('/')` denetimi `//baska-site` ve `/\baska-site` değerlerini geçiriyor. `middleware/guest.ts` içindeki `safeRedirect` `app/utils/redirect.ts`'e taşınsın; middleware ve `useAuthRedirect` onu kullansın. Giriş ve kayıt sonrası `target`'a gidilsin.
3. **Arama store'u:** `kategori/[key].vue` sorguyu sayfa içinde dolduruyor; header bundan önce render olduğu için hidrasyon uyuşmazlığı doğar. `category` rotasını `search-query.global.ts`'e (filtreler dahil) ekle, sayfadaki iki `hydrateFromRoute` çağrısını kaldır.
4. **`!` kullanımı:** `MobileMenuDrawer.vue` içindeki `focusables[0]!` ve benzeri, denetimle değiştirilsin.

Son mesaj en çok 6 satır.
