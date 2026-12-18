# Görev 5c — Tarih çökmesi ve gerçek kodu sınayan testler

1. **Çökme.** Yorum yazılan ilanın sayfası ve "Yorumlarım" `RangeError: Invalid time value` ile boş kalıyor: `createdAt`/`updatedAt` saatli ISO (`2026-12-18T15:37:00.274Z`), `parseISODate` yalnızca `YYYY-MM-DD` ayrıştırıyor.
   - `shared/utils/date.ts` `parseISODate`: saatli ISO değerini yerel takvim gününe çevirsin; `YYYY-MM-DD` davranışı değişmesin.
   - `rooms/[id]/index.vue`: kullanıcı yorumunun `date` alanı `toISODate(new Date(r.createdAt))` olsun; sıralama karışık biçimlerle bozulmasın.
2. **Onaya geçişte hata görünümü.** `checkout.vue` başarıda kart alanlarını temizlediği için sayfa kapanmadan boş alan hataları ve "₺0" görünüyor. Alanlar `onBeforeUnmount`'ta temizlensin; başarıdan yönlendirmeye kadar form yerine "Rezervasyonunuz tamamlanıyor" durumu gösterilsin.
3. **Testler kopyayı sınıyor.** `isValidTrPhone`, `luhnCheck`, `isFutureExpiry` `app/utils/validators.ts`'e taşınsın; `AddressModal.vue`, `checkout.vue` ve `tests/validation.test.ts` oradan alsın. Testteki kopyalar silinsin, beklentiler gevşetilmesin.
4. **Yeni testler:** `tests/date.test.ts` (`parseISODate` ve `formatMonthYear` saatli ve saatsiz değerle, gece yarısına yakın saat dahil; saat diliminden bağımsız yaz) ve `tests/redirect.test.ts` (`safeRedirect`: `/trips`, `//baska`, `/\baska`, `https://…`, dizi, boş).

Son mesaj en çok 6 satır.
