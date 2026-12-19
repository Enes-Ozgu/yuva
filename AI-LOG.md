# AI-LOG — Yapay zekâ kullanım günlüğü

Roller: **Claude Code (Opus 5.5)** mimari, görev tanımı, kod incelemesi, test ve commit; **Gemini 4 Neon** (Antigravity CLI) kod geliştirme. Hedefleri ve kararları öğrenci verdi. Görev istemlerinin tam metni `docs/ai/` altındadır.

> **Öğrenci notu alanı:** Her kaydın sonundaki "Öğrenci" satırı, kodu okuyup denedikten sonra öğrenci tarafından doldurulur.

## 1. Vite projesini Nuxt'a taşıma — 2026-12-09 · Claude Code

- **İstem (özet):** "Nuxt TS kullanılacak, Pinia, atomic yapı, sepet store'u, Firebase ve yerel API olsun; mevcut yuva klasörünü güncelle."
- **Çıktı:** Vue + Vite SPA, Nuxt 4'e taşındı; sepet store'u, Firebase eklentisi ve Nitro tabanlı API eklendi.
- **Değerlendirme:** Çalıştı, ancak `ssr: false` ve Nitro API seçimleri gereksinim belgesi görülmeden yapıldı ve sonradan belgeyle çelişti.
- **Düzeltme:** "Sepete git" sonrası açık kalan çekmece, rota izlenerek kapatıldı.
- **Öğrenci:**

## 2. Gereksinim denetimi, ilk deneme — 2026-12-18 · Gemini 4 Neon

- **İstem (özet):** "Gereksinim belgesini oku, projenin karşılayıp karşılamadığını dosya kanıtıyla denetle."
- **Çıktı:** Rapor üretilemedi; PDF metni kontrol karakterleri yüzünden açılamadı, dosya listeleme izni yoktu.
- **Düzeltme:** Metin temizlendi, tam dosya listesi ve ham arama çıktıları verildi.
- **Öğrenci:**

## 3. Gereksinim denetimi, ikinci deneme — 2026-12-18 · Gemini 4 Neon

- **Çıktı:** "Karşılamıyor", tahmini 47/100. Eksikler: SSR/SSG, Express, 100 ürün, atom/layout/middleware sayıları, sayfalar, git, belgeler, kopyalanmış logo.
- **Değerlendirme:** Ana bulgular kodla karşılaştırıldı ve doğrulandı. "Doğrulanamadı" denen derleme ayrıca temiz kurulumla test edildi ve geçti.
- **Öğrenci:**

## 4. Express API, ilk deneme — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/01-express-api.md`
- **Çıktı:** Hiç dosya yazılmadı; ajan yasak olmasına rağmen komut çalıştırmayı denedi ve oturum kesildi.
- **Düzeltme:** İzinler genişletilmedi; komutlar oturum düzeyinde yasaklandı, ajan dosya araçlarıyla sürdürdü.
- **Öğrenci:**

## 5. Express API, ikinci deneme — 2026-12-18 · Gemini 4 Neon

- **Çıktı:** 20 GET ucu, JSON veri (119 ilan), sorgu doğrulama, sayfalama, CORS.
- **Değerlendirme:** 40'tan fazla istekle denendi. Üç kusur bulundu: bozuk URL 500 dönüyordu, benzer ilan sayısı 8'den 4'e düşmüştü, gömülü görseller yanıtı büyütüyordu.
- **Düzeltme:** Üçü de sonraki görevde giderildi.
- **Öğrenci:**

## 6. SSR / SSG / CSR ve SEO — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/02-ssr-ssg-seo.md`
- **Çıktı:** `routeRules`, `useAsyncData`, `usePageSeo`, sunucu taraflı sayfalama, hata sayfası.
- **Değerlendirme:** Derleme düştü: `BaseModal` sunucuda `document`'e erişiyordu. Görev tanımında bu bileşen atlanmıştı; hata ajana değil tasarıma aitti.
- **Düzeltme:** `docs/ai/02b-ssr-duzeltmeleri.md`
- **Öğrenci:**

## 7. Hidrasyon uyuşmazlıkları — 2026-12-18 · Claude Code (teşhis)

- **Sorun:** Derleme ve tip kontrolü geçtiği hâlde tarayıcıda her SSR sayfasında uyuşmazlık hatası vardı.
- **Teşhis:** `app:mounted` kancası `await` kullanan sayfalarda erken çalışıyor; header arama sorgusunu sayfadan önce okuyor. Kanca seçimi görev tanımındaki yanlış bir varsayımdı.
- **Düzeltme:** `docs/ai/03b-hidrasyon.md`
- **Öğrenci:**

## 8. Atomic katman, layout ve middleware — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/03-atomic-layout-middleware.md`, kalanı için `03c-devam.md`
- **Çıktı:** Saf atom/molecule'ler, 5 layout, 3 adlandırılmış middleware, özgün logo, gerçek 404 yanıtı.
- **Değerlendirme:** Kota görevin ortasında bitti ve kod bir tip hatasıyla yarım kaldı. Gemini hatayı genel tiplerde çözmeye çalıştı; asıl neden form arayüzünün `Record<string, unknown>` genişletmesiydi. Düzeltme önce yalıtılmış kopyada denendi.
- **Öğrenci:**

## 9. Hidrasyon düzeltmesi ve tarayıcı testi — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/03b-hidrasyon.md`
- **Çıktı:** `app:suspense:resolve` kancası, arama store'unu URL'den dolduran global middleware, OpenStreetMap karoları, header taşması düzeltmesi.
- **Değerlendirme:** Gezilen SSR/SSG sayfalarında konsolda uyuşmazlık hatası kalmadı; 375, 768, 1024 ve 1280 px'te yatay taşma ölçülmedi.
- **Öğrenci:**

## 10. Firestore store'ları — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/04-firestore.md`
- **Çıktı:** Altı koleksiyon, güvenlik kuralları, `useUserDoc` / `useUserCollection`, parçalanmış store'lar, eski verinin taşınması.
- **Değerlendirme:** Tip kontrolü ve derleme geçti, ama kod incelemesinde sorun çıktı: yükleme bitmeden yazma kayıtlı siparişleri ezebiliyor, bulut yazması başarısızken onay gösteriliyor, çevrimdışı ödeme sonsuza kadar bekleyebiliyordu. Tarayıcıda ayrıca doğrudan açılan ilanın "son görüntülenenler"e eklenmediği görüldü.
- **Düzeltme:** `docs/ai/04b-firestore-duzeltmeleri.md`, `docs/ai/04c-yukleme-sirasi.md`
- **Sınır:** Akışlar yerel modda (localStorage) denendi. Firebase modu ve güvenlik kuralları bu aşamada çalıştırılarak test edilmedi.
- **Öğrenci:**

## 11. Eksik sayfalar ve çok adımlı ödeme — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/05-sayfalar-ve-odeme.md`
- **Çıktı:** Kampanya, kategori, kayıt, şifre sıfırlama, üç adımlı ödeme, sipariş onayı, adres, yorum ve bilgi sayfaları; mobil menü, adres ve yorum pencereleri.
- **Değerlendirme:** İlk sürüm dört dosyada tip hatası verdi; aynı kod dört yere kopyalanmıştı ve yönlendirme denetimi `//baska-site` değerini geçiriyordu.
- **Düzeltme:** `docs/ai/05b-duzeltmeler.md`
- **Öğrenci:**

## 12. Testlerin yakalamadığı çökme — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/06-testler.md`, ardından `docs/ai/05c-tarih-ve-dogrulayicilar.md`
- **Çıktı:** Vitest ile API, fiyat, filtre, doğrulama, tarih ve yönlendirme testleri (68 test).
- **Değerlendirme:** 58 testin tamamı geçerken, yorum yazılan ilanın sayfası tarayıcıda `Invalid time value` ile boş kaldı: saatli tarih, yalnızca gün bekleyen ayrıştırıcıya gidiyordu. Ayrıca ilk doğrulama testleri uygulama kodunu değil, test dosyasına kopyalanmış halini sınıyordu.
- **Düzeltme:** Ayrıştırıcı düzeltildi, doğrulayıcılar ortak dosyaya taşındı, testler gerçek koda bağlandı.
- **Öğrenci:**

## 13. Gereksinim denetimi, yeniden — 2026-12-18 · Gemini 4 Neon

- **İstem (özet):** "Projenin şu anki halini gereksinim belgesine göre yeniden denetle; hataları yumuşatma."
- **Çıktı:** "Kısmen karşılıyor", tahmini 83/100 (ilk denetim 47/100). Eksikler: Firebase'in çalıştırılarak test edilmemesi, demo videosu, rapor, boş öğrenci notları, commit'lerin tek güne toplanması, sabit bağlantılı `Breadcrumb`.
- **Değerlendirme:** Puan modelin tahminidir, gerçek not değildir; kodu yazan ve denetleyen aynı modeldir. Raporun doğrulayamadığı temiz kurulum ayrıca denendi: `npm ci`, 69 test, tip kontrolü, `generate` ve `build` geçti.
- **Düzeltme:** `docs/ai/05e-atom-kullanimi.md`
- **Öğrenci:**

## 14. Tablet genişliğinde arama hapı — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/05f-arama-hapi.md`
- **Sorun:** Arama sayfasının üst menüsü 768–1024 px arasında 13–87 px taşıyordu. Önceki taşma ölçümü yalnızca kısa bir sorguyla yapıldığı için bunu kaçırmıştı.
- **Çıktı:** Hap ve metinleri küçülebilir hale geldi (`min-w-0`, `truncate`), düğmeler sabitlendi.
- **Değerlendirme:** Ölçüm bu kez uzun sorgu ve varsayılan metinle, beş genişlikte tekrarlandı.
- **Öğrenci:**

## 15. Firebase modunun ilk kez çalıştırılması — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/04d-emulator-ayari.md`, `04e-ulasilamayan-firestore.md`, `04f-okuma-hatasi.md`
- **Yöntem:** Auth emülatörü açık, Firestore kapalı. Firestore emülatörü Java 25 istediği için açılamadı.
- **Bulgu:** Kod incelemesinin ve testlerin kaçırdığı dört hata çıktı: emülatör ayarı hiç okunmuyordu ve gerçek projeye düşebiliyordu; adres kaydı süresiz bekliyordu; `getDocs` sunucuya ulaşamayınca boş liste döndürdüğü için yerel adresler siliniyordu; okunamayan profil varsayılanla ezilebiliyordu.
- **Değerlendirme:** Zaman aşımı önerilmedi, çünkü kuyruktaki yazma sonradan gerçekleşip çift sipariş doğurabilirdi. Yazmalar `runTransaction`, okumalar sunucudan okuma ile değiştirildi. Aynı senaryoda adres ve sepet korundu, ödeme hata verip sipariş oluşturmadı. 101 test geçti.
- **Sınır:** Güvenlik kuralları ve başarılı Firestore yazması henüz denenmedi.
- **Öğrenci:**

## 16. Firestore açıkken deneme ve güvenlik kuralları — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/04g-yeni-cihazda-giris.md`
- **Yöntem:** Auth ve Firestore emülatörleri birlikte açıldı. Kurallar 53 izin/ret denemesiyle sınandı; ayrıca 14 kural koşulu tek tek bozularak testin bunu yakalayıp yakalamadığına bakıldı.
- **Bulgu:** Kurallarda hata çıkmadı, ama testte bir boşluk vardı: iptal ederken tutarı değiştirme denemesi eksikti, eklendi. Tarayıcıda gerçek bir hata bulundu: hesabı olan biri yeni bir cihazda giriş sayfasından kayıt formuna düşüyordu, çünkü Firebase modunda "bu cihazda görülmemiş e-posta", "hesap yok" sayılıyordu.
- **Değerlendirme:** Kayıt, misafir sepetinin hesaba taşınması, ödeme, iptal, adres, yorum ve favori sunucudaki belgelerden doğrulandı; sipariş kaydında kartın yalnızca son 4 hanesi var. Tarayıcı verisi silinip yeniden girilince hepsi geri geldi. Bağlantı kesilip geri gelince yerel ve uzak veri kayıpsız birleşti.
- **Düzeltme:** Giriş penceresi Firebase modunda önce şifre soruyor; giriş ve kayıt adımları arasında bağlantı var. 101 test geçti.
- **Sınır:** Gerçek bir Firebase projesine karşı denenmedi. Kural testi emülatör gerektirdiği için `npm run test` içinde değil.
- **Öğrenci:**

## 17. Gerçek Firebase projesine bağlama — 2026-12-19 · Claude Code

- **İstem (özet):** "Firebase için gerekenleri yap."
- **Çıktı:** Öğrencinin hesabında ücretsiz planda Firebase projesi açıldı; e-posta/şifre girişi, Frankfurt bölgesinde Firestore ve depodaki `firestore.rules` yayımlandı. Ayar değerlerini `.env` dosyasına öğrenci yazdı; değerler ajana gösterilmedi, `.env` git dışında.
- **Değerlendirme:** Demo girişi, sepet, adres, ödeme, iptal ve favori gerçek projede çalıştı. Yerel kopyalar silinince veriler buluttan geri geldi. Giriş yapmadan sipariş, adres, sepet, favori ve kullanıcı okuma ile sipariş yazma 403 ile reddedildi; yalnızca yorumlar okunabildi.
- **Ek deneme:** Öğrenci e-posta ile yeni hesap açtı; bu hesapla verilen sipariş Firestore konsolunda görüldü.
- **Sınır:** Şifre sıfırlama ve yorum yazma gerçek projede denenmedi.
- **Öğrenci:**
