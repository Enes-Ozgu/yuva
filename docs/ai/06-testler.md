# Görev 6 — Birim testleri (Vitest)

Önce `AGENTS.md` oku. Yalnızca dosya araçları, yeni paket yok. Uygulama kodunu test geçsin diye değiştirme; hata bulursan `HATA:` satırıyla bildir.

1. `vitest.config.ts`: `#shared` ve `~` takma adları, `node` ortamı, `tests/**/*.test.ts`.
2. `tests/api.test.ts`: `createApp()`'i geçici portta (`listen(0)`) açıp `fetch` ile test et: sayfalama sınırları ve sayfalar arası çakışmama, sıralama, filtre birleşimi, 400 (limit, page, tarih, kategori, sort), 404, bozuk URL → 400, CORS izinli/izinsiz origin, `bookedOffsets` sızmaması, veri alt sınırları (≥100 ilan, ≥10 kategori, ≥8 ev sahibi).
3. `tests/pricing.test.ts`: gece sayısı, haftalık indirim, kampanya indirimi, geçersiz aralık `null`.
4. `tests/filter.test.ts`: tarih çakışması sınırı (çıkış günü = giriş günü çakışmaz), Türkçe büyük/küçük harf (`İstanbul`, `ısparta`).
5. `tests/validation.test.ts`: e-posta, telefon, posta kodu, Luhn, son kullanma tarihi.
