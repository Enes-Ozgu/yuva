# Görev 4b — Firestore inceleme düzeltmeleri

Görev 4'ün kodu tip kontrolünden ve derlemeden geçti; kod incelemesinde şu hatalar bulundu. Yalnızca bunları düzelt.

1. **Veri kaybı (en önemli).** `useUserCollection`: `upsert`/`remove`, ilk yükleme bitmeden çağrılırsa (girişten hemen sonra `seedDemo()`, `commitBatch()`) boş `items` listesini localStorage'daki kayıtların üzerine yazıyor; demo sipariş de her girişte çoğalıyor. Composable `whenReady(): Promise<void>` sunsun: o anki oturum kullanıcısının (`auth.user.id`) yüklemesi bitince çözülür, kullanıcı değişirse yenisini bekler, oturum yoksa hemen çözülür. `upsert`, `remove`, `commitBatch` ve `seedDemo` önce bunu beklesin. Bekleme sonrasında kullanıcı değiştiyse işlem `AUTH_CHANGED` hatasıyla dursun.
2. **Yanlış başarı.** `upsert`/`remove` uzak yazma başarısız olunca yereli önceki haline döndürsün, toast göstersin ve hatayı fırlatsın; çağıranlar başarı mesajı göstermesin. İptal (`cancelTrip`, `cancelExperience`), `book`, `bookExperience` `async` olsun ve yazmayı beklesin; bildirim ve ev sahibi mesajı yalnızca yazma başarılıysa eklensin. Tüm çağıran sayfalar `await` + `try/catch` kullansın.
3. **Çevrimdışı ödeme.** Firestore yazmaları çevrimdışıyken sonuçlanmaz; `commitBatch` Firebase modunda `navigator.onLine === false` ise hemen anlaşılır hata fırlatsın.
4. **Çıkışta bekleyen yazma.** `useUserDoc` 400 ms bekleyen değişikliği kullanıcı değişince yazıyor, ama o anda `signOut` tamamlandığı için Firestore reddediyor. `auth.ts` `onBeforeLogout(fn: () => Promise<void>)` kaydı sunsun; `logout()` bu işlevleri (en çok 2 sn) bekleyip sonra `signOut` yapsın. `useUserDoc` bekleyen yazmasını buraya kaydetsin.
5. **Kurallar.** `reviews` oluşturma: `reviewId == request.resource.data.orderId` (sipariş başına tek yorum) ve siparişin `kind == 'stay'`, `status == 'confirmed'` olması şart. `stores/reviews.ts` yeni yorum kimliği olarak `orderId` kullansın.

Son mesaj en çok 8 satır.
