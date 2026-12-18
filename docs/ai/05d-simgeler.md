# Görev 5d — Eksik simgeler

`AppIcon`, `app/components/atoms/icons.ts` içinde bulunmayan adlarda boş daire gösteriyor. Eksikler: `ArrowRight`, `CircleHelp`, `FileSearch`, `Handshake`, `Layers`, `LayoutGrid`, `LogOut`, `MailCheck`, `Sun`, `TriangleAlert`.

1. Bunları `icons.ts`'e ekle. `lucide-vue-next` 1.x'te adı değişmiş olanlar için `node_modules/lucide-vue-next` tip dosyasından gerçek dışa aktarım adını doğrula; gerekiyorsa eski ada takma ad ver.
2. `tests/icons.test.ts`: `app/**/*.{vue,ts}` içindeki sabit simge adlarını (`icon: 'X'`, `AppIcon|EmptyState|ErrorState` üzerinde `name="X"`/`icon="X"`) ve `server-api/data/*.json` içindeki `"icon"` değerlerini tarasın; `ICONS`'ta olmayanı dosya adıyla bildirsin. Tarama en az 50 farklı ad bulmalı (boş tarama testi geçirmesin).

Başka dosya değiştirme. Son mesaj en çok 4 satır.
