# Görev 4d — Emülatör ayarı

Emülatörle denemede bulundu: `NUXT_PUBLIC_FIREBASE_USE_EMULATOR=true` tarayıcıya metin değil mantıksal `true` olarak geliyor (Nuxt ortam değişkenini dönüştürüyor). `00.firebase.client.ts` ise `cfg.useEmulator === 'true'` arıyor; emülatör hiç açılmıyor. Gerçek anahtarlar doluysa emülatör istendiği hâlde **gerçek projeye** bağlanır.

1. `app/utils/firebase-config.ts`: `isEmulatorEnabled(value: unknown): boolean` — `true`, `'true'`, `'1'`, `1` (boşluk ve büyük harf fark etmez) için doğru, diğer her şey için yanlış. Eklenti bunu kullansın.
2. Emülatör açıkken `projectId` boşsa `demo-yuva` kullanılsın; `demo-` ile başlamayan projede emülatör istendiyse de yalnızca emülatöre bağlanılsın, hiçbir durumda gerçek servise düşülmesin.
3. `tests/firebase-config.test.ts`: yukarıdaki değerler ve `false`, `'false'`, `''`, `undefined`, `'0'`.
4. `.env.example`: statik sayfalar ayarı derleme anında aldığı için `.env` değişince yeniden derleme gerektiğini bir satırla yaz.

Başka dosya değiştirme. Son mesaj en çok 4 satır.
