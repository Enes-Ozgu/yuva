# Görev 4f — Okunamayan veri boş veri değildir

Auth açık, Firestore kapalıyken tarayıcıda doğrulandı: `getDocs` hata vermiyor, önbellekten **boş** sonuç dönüyor. `useUserCollection` bunu gerçek sanıp localStorage'daki adresleri siliyor (siparişler ve yorumlar da aynı yolda).

1. `useUserCollection.ts` ve `reviews.ts` `loadForListing`: `getDocsFromServer` kullan. Hata olursa yerel kopya gösterilsin ve **üzerine yazılmasın**.
2. `useUserDoc.ts`: `getDocFromServer` kullan. Okuma başarısızsa uzak belge "bilinmiyor" sayılsın: değişiklikler yalnızca yerele yazılsın, uzak yazma yapılmasın. Tarayıcının `online` olayında ve sonraki değişiklikte okuma yeniden denensin; başarılı olunca yerel ile uzak `merge` edilip yazılsın. `favorites.ts`'e `merge` ekle: listeler `id` ile, aynı listenin ilanları küme olarak, son görüntülenenler sırası korunup mevcut sınırla birleşsin.
3. `auth.ts` `loadProfile`: varsayılan profil yalnızca okuma **başarılı** ve belge yoksa Firestore'a yazılsın. Okuma başarısızsa yalnızca bellekte kullanılsın.
4. `app/utils/firestore.ts`: `unavailable` mesajı okuma ve yazmada farklı olsun. `formatFirestoreError(error, fallback)` bu kodda `fallback` metnini kullansın; kullanıcı beklediği yazmalarda fallback "Sunucuya ulaşılamadı, kaydedilemedi. Lütfen tekrar deneyin." olsun ("yerel kopya korundu" yalnızca gerçekten korunduğunda).
5. Birleştirme mantığı saf işlev olsun (`app/utils/merge.ts`, sepet ve favori) ve `tests/merge.test.ts` ile sınansın: boş uzak, boş yerel, ortak kayıt, sıra, sınır.

Başka davranış değiştirme. Son mesaj en çok 6 satır.
