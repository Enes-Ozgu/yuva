# Görev 4 — Firestore koleksiyonları ve güvenlik kuralları

Önce `AGENTS.md` oku. Yalnızca dosya araçları. Silinecekleri `SİL:` ile listele.

## Mimari karar

Altı koleksiyon. Belge başına kullanıcı: `users/{uid}`, `carts/{uid}`, `favorites/{uid}`. Liste (belgede `uid` alanı): `orders/{id}`, `addresses/{id}`, `reviews/{id}`. Firebase yoksa aynı arayüz localStorage ile çalışır. Firestore hatası sessiz yutulmaz: yerel kopya korunur, `ui.toast` ile bildirilir, store'da `syncError` tutulur.

## Dosyalar

1. `app/composables/useUserDoc.ts`: `useUserDoc<T>(collection, initial)` → `{ data, ready, syncing, error }`. Kullanıcı değişince yükler, değişiklikleri 400 ms debounce ile yazar, kullanıcı değişirken bekleyen yazmayı **eski** uid'e yazar, yükleme bitmeden yazmaz.
2. `app/composables/useUserCollection.ts`: `useUserCollection<T extends { id: string }>(name)` → `{ items, ready, error, upsert, remove }`; `where('uid','==',uid)`.
3. Store'lar: `user-data.ts` parçalanır:
   - `favorites.ts`: listeler, `isSaved`, son görüntülenenler (mevcut adlarla)
   - `orders.ts`: `trips`, `experienceBookings`, `book`, `bookExperience`, `cancel*`, `seedDemo`. Tek `Order` tipi (`kind: 'stay' | 'experience'`), `orders` koleksiyonunda. Var olan `Trip`/`ExperienceBooking` arayüzleri getter olarak korunur.
   - `addresses.ts`: `Address { id, title, fullName, phone, city, district, line, postalCode, isDefault }`; `save`, `remove`, `setDefault` (tek varsayılan)
   - `reviews.ts`: `UserReview { id, listingId, orderId, rating, text, authorName, createdAt, updatedAt }`; yalnızca tamamlanmış ve iptal edilmemiş konaklamaya, sipariş başına bir yorum; `save`, `remove`, `loadForListing(listingId)` (herkese açık okuma)
   - `inbox.ts`: mesaj ve bildirimler (yerel kalır)
   - Tüm çağıranları güncelle. Eski `yuva:user-data` localStorage verisi bir kez yeni store'lara taşınır.
4. `cart.ts`: `useUserDoc` kullanır, misafir sepetiyle birleştirme korunur. `checkout()` sırayla güvenli: tüm siparişler tek `writeBatch` ile yazılır; yazma başarısızsa sepet boşaltılmaz ve hata fırlatılır.
5. `00.firebase.client.ts`: `runtimeConfig.public.firebase.useEmulator` `'true'` ise Auth `127.0.0.1:9099` ve Firestore `127.0.0.1:8080` emülatörüne bağlan. `nuxt.config.ts` ve `.env.example` güncellenir.
6. `firebase.json` (firestore rules/indexes, emülatörler, ui kapalı), `firestore.indexes.json`, `firestore.rules`:
   - varsayılan ret; `users|carts|favorites/{uid}` yalnızca sahibi
   - `orders`: sahibi okur; oluştururken `uid == auth.uid`, `total` sayı ve ≥ 0, durum `confirmed`; güncellemede yalnızca `status` → `cancelled`; silme yok
   - `addresses`: sahibi; `uid` değiştirilemez
   - `reviews`: herkes okur; sahibi yazar; `rating` 1–5 tam sayı, `text` 10–1000 karakter; `uid`, `listingId`, `orderId` değiştirilemez; oluştururken ilgili `orders` belgesi bu kullanıcıya ait ve aynı ilan olmalı
7. `auth.ts`: `resetPassword(email)` (Firebase `sendPasswordResetEmail`; yerelde simülasyon). Hesabın var olup olmadığını açığa vurma.
8. `auth.ts` `init()`: çevrimdışıyken `setDoc` sonuçlanmadığı için `loadProfile` içindeki `await saveProfile` ilk açılışı (dolayısıyla `auth` middleware'ini) süresiz bekletebilir. Profil yazması `init()`'i bekletmesin; hata yine bildirilsin.

Son mesaj: `SİL:` listesi, değişen dosyalar, riskler.
