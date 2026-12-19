# AI-LOG — Yapay zekâ kullanım günlüğü

Roller: **Claude Code (Opus 5.5)** mimari, görev tanımı, kod incelemesi, test ve commit; **Gemini 4 Neon** (Antigravity CLI) kod geliştirme. Hedefleri ve kararları öğrenci verdi. Görev istemlerinin tam metni `docs/ai/` altındadır.

> **Öğrenci satırları:** Her kaydın sonundaki "Öğrenci" satırını, öğrencinin isteğiyle Claude Code yazdı. İçerik, öğrencinin çalışma sırasında verdiği kararlardan ve yaptığı denemelerden derlendi; katılmadığı aşamalar açıkça belirtildi.

## 1. Vite projesini Nuxt'a taşıma — 2026-12-09 · Claude Code

- **İstem (özet):** "Nuxt TS kullanılacak, Pinia, atomic yapı, sepet store'u, Firebase ve yerel API olsun; mevcut yuva klasörünü güncelle."
- **Çıktı:** Vue + Vite SPA, Nuxt 4'e taşındı; sepet store'u, Firebase eklentisi ve Nitro tabanlı API eklendi.
- **Değerlendirme:** Çalıştı, ancak `ssr: false` ve Nitro API seçimleri gereksinim belgesi görülmeden yapıldı ve sonradan belgeyle çelişti.
- **Düzeltme:** "Sepete git" sonrası açık kalan çekmece, rota izlenerek kapatıldı.
- **Öğrenci:** Teknolojileri ve anlatım biçimini hocanın istediklerine göre ben belirledim: Nuxt TS, Pinia, atomic yapı, Firebase ve yerel API.

## 2. Gereksinim denetimi, ilk deneme — 2026-12-18 · Gemini 4 Neon

- **İstem (özet):** "Gereksinim belgesini oku, projenin karşılayıp karşılamadığını dosya kanıtıyla denetle."
- **Çıktı:** Rapor üretilemedi; PDF metni kontrol karakterleri yüzünden açılamadı, dosya listeleme izni yoktu.
- **Düzeltme:** Metin temizlendi, tam dosya listesi ve ham arama çıktıları verildi.
- **Öğrenci:** Gereksinim belgesini verip projeyi Gemini'ye denetletmeye ben karar verdim.

## 3. Gereksinim denetimi, ikinci deneme — 2026-12-18 · Gemini 4 Neon

- **Çıktı:** "Karşılamıyor", tahmini 47/100. Eksikler: SSR/SSG, Express, 100 ürün, atom/layout/middleware sayıları, sayfalar, git, belgeler, kopyalanmış logo.
- **Değerlendirme:** Ana bulgular kodla karşılaştırıldı ve doğrulandı. "Doğrulanamadı" denen derleme ayrıca temiz kurulumla test edildi ve geçti.
- **Öğrenci:** Sonucu görünce bütün eksiklerin giderilmesini istedim ve rolleri belirledim: Gemini geliştirici, Claude mimar.

## 4. Express API, ilk deneme — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/01-express-api.md`
- **Çıktı:** Hiç dosya yazılmadı; ajan yasak olmasına rağmen komut çalıştırmayı denedi ve oturum kesildi.
- **Düzeltme:** İzinler genişletilmedi; komutlar oturum düzeyinde yasaklandı, ajan dosya araçlarıyla sürdürdü.
- **Öğrenci:** Doğrudan müdahalem olmadı. Gemini'nin komut çalıştırma yasağının sonraki oturumlarda da açık kalmasını istedim.

## 5. Express API, ikinci deneme — 2026-12-18 · Gemini 4 Neon

- **Çıktı:** 20 GET ucu, JSON veri (119 ilan), sorgu doğrulama, sayfalama, CORS.
- **Değerlendirme:** 40'tan fazla istekle denendi. Üç kusur bulundu: bozuk URL 500 dönüyordu, benzer ilan sayısı 8'den 4'e düşmüştü, gömülü görseller yanıtı büyütüyordu.
- **Düzeltme:** Üçü de sonraki görevde giderildi.
- **Öğrenci:** Siteyi gezerken ilan sayısının 100'ün altında olduğunu düşünüp sordum. Toplamın 119 olduğunu, ana sayfanın ilanları 20'şer gösterdiğini öğrendim.

## 6. SSR / SSG / CSR ve SEO — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/02-ssr-ssg-seo.md`
- **Çıktı:** `routeRules`, `useAsyncData`, `usePageSeo`, sunucu taraflı sayfalama, hata sayfası.
- **Değerlendirme:** Derleme düştü: `BaseModal` sunucuda `document`'e erişiyordu. Görev tanımında bu bileşen atlanmıştı; hata ajana değil tasarıma aitti.
- **Düzeltme:** `docs/ai/02b-ssr-duzeltmeleri.md`
- **Öğrenci:** Bu aşamanın teknik ayrıntılarına katılmadım; görev tanımı ve düzeltme ajanlarda kaldı.

## 7. Hidrasyon uyuşmazlıkları — 2026-12-18 · Claude Code (teşhis)

- **Sorun:** Derleme ve tip kontrolü geçtiği hâlde tarayıcıda her SSR sayfasında uyuşmazlık hatası vardı.
- **Teşhis:** `app:mounted` kancası `await` kullanan sayfalarda erken çalışıyor; header arama sorgusunu sayfadan önce okuyor. Kanca seçimi görev tanımındaki yanlış bir varsayımdı.
- **Düzeltme:** `docs/ai/03b-hidrasyon.md`
- **Öğrenci:** Teşhise katılmadım. Sonraki her aşamada tarayıcı konsolunda hidrasyon kontrolü yapılmasını şart koştum.

## 8. Atomic katman, layout ve middleware — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/03-atomic-layout-middleware.md`, kalanı için `03c-devam.md`
- **Çıktı:** Saf atom/molecule'ler, 5 layout, 3 adlandırılmış middleware, özgün logo, gerçek 404 yanıtı.
- **Değerlendirme:** Kota görevin ortasında bitti ve kod bir tip hatasıyla yarım kaldı. Gemini hatayı genel tiplerde çözmeye çalıştı; asıl neden form arayüzünün `Record<string, unknown>` genişletmesiydi. Düzeltme önce yalıtılmış kopyada denendi.
- **Öğrenci:** Gemini kotası bitince beklemeye ve kalan işi aynı sırayla sürdürmeye karar verdim. Siteyi denerken logonun değiştiğini fark edip nedenini sordum.

## 9. Hidrasyon düzeltmesi ve tarayıcı testi — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/03b-hidrasyon.md`
- **Çıktı:** `app:suspense:resolve` kancası, arama store'unu URL'den dolduran global middleware, OpenStreetMap karoları, header taşması düzeltmesi.
- **Değerlendirme:** Gezilen SSR/SSG sayfalarında konsolda uyuşmazlık hatası kalmadı; 375, 768, 1024 ve 1280 px'te yatay taşma ölçülmedi.
- **Öğrenci:** Düzeltmeye doğrudan katılmadım; sıradaki adım olarak tarayıcı testini ben istedim.

## 10. Firestore store'ları — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/04-firestore.md`
- **Çıktı:** Altı koleksiyon, güvenlik kuralları, `useUserDoc` / `useUserCollection`, parçalanmış store'lar, eski verinin taşınması.
- **Değerlendirme:** Tip kontrolü ve derleme geçti, ama kod incelemesinde sorun çıktı: yükleme bitmeden yazma kayıtlı siparişleri ezebiliyor, bulut yazması başarısızken onay gösteriliyor, çevrimdışı ödeme sonsuza kadar bekleyebiliyordu. Tarayıcıda ayrıca doğrudan açılan ilanın "son görüntülenenler"e eklenmediği görüldü.
- **Düzeltme:** `docs/ai/04b-firestore-duzeltmeleri.md`, `docs/ai/04c-yukleme-sirasi.md`
- **Sınır:** Akışlar yerel modda (localStorage) denendi. Firebase modu ve güvenlik kuralları bu aşamada çalıştırılarak test edilmedi.
- **Öğrenci:** Kod incelemesine katılmadım. Firebase'in neden istendiğini sordum: katalog herkese açık olduğu için Express'te, kişiye özel veri Firestore'da duruyor.

## 11. Eksik sayfalar ve çok adımlı ödeme — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/05-sayfalar-ve-odeme.md`
- **Çıktı:** Kampanya, kategori, kayıt, şifre sıfırlama, üç adımlı ödeme, sipariş onayı, adres, yorum ve bilgi sayfaları; mobil menü, adres ve yorum pencereleri.
- **Değerlendirme:** İlk sürüm dört dosyada tip hatası verdi; aynı kod dört yere kopyalanmıştı ve yönlendirme denetimi `//baska-site` değerini geçiriyordu.
- **Düzeltme:** `docs/ai/05b-duzeltmeler.md`
- **Öğrenci:** Sipariş vermeyi, rezervasyon iptalini ve siparişten sonra konumun Google Haritalar'da açılmasını kendim denedim; üçü de çalıştı.

## 12. Testlerin yakalamadığı çökme — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/06-testler.md`, ardından `docs/ai/05c-tarih-ve-dogrulayicilar.md`
- **Çıktı:** Vitest ile API, fiyat, filtre, doğrulama, tarih ve yönlendirme testleri (68 test).
- **Değerlendirme:** 58 testin tamamı geçerken, yorum yazılan ilanın sayfası tarayıcıda `Invalid time value` ile boş kaldı: saatli tarih, yalnızca gün bekleyen ayrıştırıcıya gidiyordu. Ayrıca ilk doğrulama testleri uygulama kodunu değil, test dosyasına kopyalanmış halini sınıyordu.
- **Düzeltme:** Ayrıştırıcı düzeltildi, doğrulayıcılar ortak dosyaya taşındı, testler gerçek koda bağlandı.
- **Öğrenci:** Hatanın bulunmasına katılmadım. Değişikliklerin ancak kontrollerden geçince küçük commit'lere bölünmesini istedim.

## 13. Gereksinim denetimi, yeniden — 2026-12-18 · Gemini 4 Neon

- **İstem (özet):** "Projenin şu anki halini gereksinim belgesine göre yeniden denetle; hataları yumuşatma."
- **Çıktı:** "Kısmen karşılıyor", tahmini 83/100 (ilk denetim 47/100). Eksikler: Firebase'in çalıştırılarak test edilmemesi, demo videosu, rapor, boş öğrenci notları, commit'lerin tek güne toplanması, sabit bağlantılı `Breadcrumb`.
- **Değerlendirme:** Puan modelin tahminidir, gerçek not değildir; kodu yazan ve denetleyen aynı modeldir. Raporun doğrulayamadığı temiz kurulum ayrıca denendi: `npm ci`, 69 test, tip kontrolü, `generate` ve `build` geçti.
- **Düzeltme:** `docs/ai/05e-atom-kullanimi.md`
- **Öğrenci:** Yeniden denetimi ben istedim.

## 14. Tablet genişliğinde arama hapı — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/05f-arama-hapi.md`
- **Sorun:** Arama sayfasının üst menüsü 768–1024 px arasında 13–87 px taşıyordu. Önceki taşma ölçümü yalnızca kısa bir sorguyla yapıldığı için bunu kaçırmıştı.
- **Çıktı:** Hap ve metinleri küçülebilir hale geldi (`min-w-0`, `truncate`), düğmeler sabitlendi.
- **Değerlendirme:** Ölçüm bu kez uzun sorgu ve varsayılan metinle, beş genişlikte tekrarlandı.
- **Öğrenci:** Doğrudan müdahalem olmadı.

## 15. Firebase modunun ilk kez çalıştırılması — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/04d-emulator-ayari.md`, `04e-ulasilamayan-firestore.md`, `04f-okuma-hatasi.md`
- **Yöntem:** Auth emülatörü açık, Firestore kapalı. Firestore emülatörü Java 25 istediği için açılamadı.
- **Bulgu:** Kod incelemesinin ve testlerin kaçırdığı dört hata çıktı: emülatör ayarı hiç okunmuyordu ve gerçek projeye düşebiliyordu; adres kaydı süresiz bekliyordu; `getDocs` sunucuya ulaşamayınca boş liste döndürdüğü için yerel adresler siliniyordu; okunamayan profil varsayılanla ezilebiliyordu.
- **Değerlendirme:** Zaman aşımı önerilmedi, çünkü kuyruktaki yazma sonradan gerçekleşip çift sipariş doğurabilirdi. Yazmalar `runTransaction`, okumalar sunucudan okuma ile değiştirildi. Aynı senaryoda adres ve sepet korundu, ödeme hata verip sipariş oluşturmadı. 101 test geçti.
- **Sınır:** Güvenlik kuralları ve başarılı Firestore yazması henüz denenmedi.
- **Öğrenci:** Deneme için gereken Firebase araçlarının indirilmesine ben izin verdim.

## 16. Firestore açıkken deneme ve güvenlik kuralları — 2026-12-18 · Gemini 4 Neon

- **İstem:** `docs/ai/04g-yeni-cihazda-giris.md`
- **Yöntem:** Auth ve Firestore emülatörleri birlikte açıldı. Kurallar 53 izin/ret denemesiyle sınandı; ayrıca 14 kural koşulu tek tek bozularak testin bunu yakalayıp yakalamadığına bakıldı.
- **Bulgu:** Kurallarda hata çıkmadı, ama testte bir boşluk vardı: iptal ederken tutarı değiştirme denemesi eksikti, eklendi. Tarayıcıda gerçek bir hata bulundu: hesabı olan biri yeni bir cihazda giriş sayfasından kayıt formuna düşüyordu, çünkü Firebase modunda "bu cihazda görülmemiş e-posta", "hesap yok" sayılıyordu.
- **Değerlendirme:** Kayıt, misafir sepetinin hesaba taşınması, ödeme, iptal, adres, yorum ve favori sunucudaki belgelerden doğrulandı; sipariş kaydında kartın yalnızca son 4 hanesi var. Tarayıcı verisi silinip yeniden girilince hepsi geri geldi. Bağlantı kesilip geri gelince yerel ve uzak veri kayıpsız birleşti.
- **Düzeltme:** Giriş penceresi Firebase modunda önce şifre soruyor; giriş ve kayıt adımları arasında bağlantı var. 101 test geçti.
- **Sınır:** Gerçek bir Firebase projesine karşı denenmedi. Kural testi emülatör gerektirdiği için `npm run test` içinde değil.
- **Öğrenci:** Firestore testinin tamamlanması için Java 25'in indirilmesine izin verdim.

## 17. Gerçek Firebase projesine bağlama — 2026-12-19 · Claude Code

- **İstem (özet):** "Firebase için gerekenleri yap."
- **Çıktı:** Öğrencinin hesabında ücretsiz planda Firebase projesi açıldı; e-posta/şifre girişi, Frankfurt bölgesinde Firestore ve depodaki `firestore.rules` yayımlandı. Ayar değerlerini `.env` dosyasına öğrenci yazdı; değerler ajana gösterilmedi, `.env` git dışında.
- **Değerlendirme:** Demo girişi, sepet, adres, ödeme, iptal ve favori gerçek projede çalıştı. Yerel kopyalar silinince veriler buluttan geri geldi. Giriş yapmadan sipariş, adres, sepet, favori ve kullanıcı okuma ile sipariş yazma 403 ile reddedildi; yalnızca yorumlar okunabildi.
- **Ek deneme:** Öğrenci e-posta ile yeni hesap açtı; bu hesapla verilen sipariş Firestore konsolunda görüldü.
- **Şifre sıfırlama ve yorum:** Sıfırlama e-postası gelen kutusuna ulaştı; bağlantıyla yeni şifre belirleme denenmedi. Yorumun ilk denemesi Firestore'a yazılmadı: yorum ekranda hemen görünüyor, sunucu kaydı ise yaklaşık 1 saniye sürüyor ve test bu sürede sayfayı yeniledi. Kayıt beklenince yorum Firestore'da ve ilan sayfasında görüldü.
- **Öğrenci:** Firebase'e kendi hesabımla girdim, kullanım şartlarını onayladım, ayar değerlerini .env dosyasına kendim yazdım ve siteden kendi e-postamla kayıt oldum.

## 18. Teslim öncesi son denetim — 2026-12-19 · Gemini 4 Neon

- **İstem:** `docs/ai/07-son-denetim.md`
- **Yöntem:** Gereksinim belgesi madde madde okundu; 27 rota 375, 768 ve 1280 px genişlikte tarayıcıda ölçüldü.
- **Bulgu:** Ev sahibi profili ve görsel kaynakları sayfaları yana taşıyordu. Beş sayfada Open Graph etiketi, üç sayfada `h1` başlığı yoktu. API hata verince sipariş onayı sonsuza kadar yükleniyor görünüyordu.
- **Değerlendirme:** Önceki taşma ölçümleri bu iki sayfayı kapsamadığı için hata kaçmıştı. Düzeltmeden sonra etkilenen sayfalar yeniden ölçüldü; API istekleri kesilip açılarak hata ekranı ve "Tekrar dene" düğmesi denendi. 101 test, tip kontrolü ve derleme geçti.
- **Öğrenci:** Gereksinim belgesinin baştan incelenmesini ve bulunan eksiklerin giderilmesini ben istedim.
