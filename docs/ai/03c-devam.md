# Görev 3c — Görev 3'ün kalanı

Görev 3 kota nedeniyle yarım kaldı. Biten: atomlar, molecule'ler, organism'ler, 5 layout, 3 adlandırılmış middleware, 404 düzeltmeleri. `docs/ai/03-atomic-layout-middleware.md` içindeki kurallar geçerli. Yalnızca kalanı yap (1-6 uygulandı, kalan: 7):

1. `AuthModal.vue` satır 43: `useFormValidation` çağrısında TS2345 (`FieldRule` form tipiyle uyuşmuyor). Kök nedeni `app/composables/useFormValidation.ts` genel tiplerinde düzelt (kurallar `FieldRule<T[K], T>` gibi alan tipine bağlansın); `any` veya tip zorlaması yok.
2. `account-settings/{index,login-and-security,personal-info,preferences}.vue`: `layout: 'account'`, `middleware: 'auth'`.
3. `become-a-host.vue`: `middleware: 'auth'` (layout `focus` kalır).
4. `login.vue`: `layout: 'auth'`, `middleware: 'guest'`; layout ile çift başlık/kenarlık oluşmasın.
5. `book/[id].vue`: `layout: 'checkout'`.
6. `app/types/page-meta.d.ts`: `requiresAuth` kalksın. `app/middleware/auth.global.ts` bu değişikliklerden sonra gereksiz; `SİL:` olarak yaz.
7. Ardından `docs/ai/03b-hidrasyon.md` görevini tamamen uygula.

Son mesaj en çok 10 satır.
