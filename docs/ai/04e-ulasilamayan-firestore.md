# Görev 4e — Firestore'a ulaşılamadığında yazmalar

Auth açık, Firestore kapalıyken denendi (`navigator.onLine` yine `true`). Adres kaydı süresiz dönüyor: `setDoc`, `deleteDoc` ve `writeBatch.commit()` yazmayı kuyruğa alıyor ve bağlantı gelene kadar sonuçlanmıyor. Zaman aşımı eklemek çözüm değil; kuyruktaki yazma sonradan gerçekleşip çift sipariş doğurur.

1. Kullanıcının sonucunu beklediği yazmalar kuyruğa girmeyen `runTransaction` ile yapılsın (sunucuya ulaşamazsa hata döner):
   - `useUserCollection.ts`: `upsert`, `remove`
   - `orders.ts`: `commitBatch` (tüm siparişler tek işlemde, yine atomik)
   Hata davranışı aynı kalsın: yerel geri alınır, anlaşılır mesaj, hata fırlatılır, sepet boşalmaz.
2. Arka plan yazmaları (`useUserDoc` sepet/favori, profil) kuyrukta kalabilir; değişmesin.
3. `ui.toast`: aynı tür ve mesajda bir bildirim zaten görünüyorsa ikincisi eklenmesin.
4. `tests/ui-store.test.ts`: 3. maddeyi sına (Pinia `setActivePinia`).

Başka davranış değiştirme. Son mesaj en çok 5 satır.
