# Yuva: Dönem Projesi Raporu

**Öğrenci:** Enes Özgü · **Ders:** Web Programlama · **Hedef site:** Airbnb · **Tarih:** 19 Aralık 2026

## 1. Proje

Yuva; konaklama arama, sepete ekleme, ödeme ve rezervasyon yönetimi sunan bir pazaryeri sitesidir. Airbnb'nin sayfa düzeni ve kullanım akışı örnek alındı; logo, metinler ve veriler projeye özgüdür.

Proje Nuxt 4, TypeScript, Pinia, Express 5 ve Firebase ile yazıldı. Katalog herkese açık olduğu için Express API'den, sepet ve sipariş gibi kişiye özel veriler Firestore'dan gelir. Katalog sayfaları SSR, bilgi sayfaları SSG, kullanıcıya özel sayfalar CSR ile çalışır. Örnek veride 119 ilan, 16 kategori ve 16 ev sahibi vardır.

## 2. Karşılaşılan zorluklar

- **Yanlış başlangıç:** İlk sürüm, gereksinim belgesi incelenmeden `ssr: false` ve Nitro API ile kuruldu. Belgeyle çeliştiği için render modları ve API yeniden yapıldı.
- **Hidrasyon hataları:** Derleme ve tip kontrolü geçtiği hâlde, tarayıcıda sunucu ile istemcinin ilk çıktısı uyuşmuyordu. Tarayıcıdaki kayıtlı veri sayfa hazır olmadan okunuyordu; okuma hidrasyon sonrasına alındı.
- **Firestore'da veri kaybı riski:** Sunucuya ulaşılamadığında boş liste dönüyor ve yerel adresler siliniyordu. Okumalar doğrudan sunucudan yapılacak, yazmalar işlem (transaction) kullanacak biçimde değiştirildi.
- **Yeni cihazdan giriş:** Hesabı olan bir kullanıcı, yeni bir cihazda giriş yerine kayıt formuna düşüyordu. Giriş penceresi artık önce şifre soruyor.
- **Testlerin kaçırdığı çökme:** 58 testin tamamı geçerken, yorum yazılan bir ilanın sayfası tarayıcıda boş kaldı. Neden, saat içeren bir tarihin yanlış ayrıştırılmasıydı.

## 3. Yapay zekânın katkısı

Çalışma iki ajanla yürütüldü. **Gemini 4 Neon** kodun büyük bölümünü yazdı. **Claude Code** görev tanımlarını hazırladı, kodu inceledi, denedi ve commit etti. Teknolojileri, ajanların rollerini, çalışma sırasını ve uyulacak kuralları öğrenci belirledi. Sipariş, iptal ve konum bağlantısını öğrenci sitede ayrıca denedi; Firebase hesabı ve ayar dosyası da öğrenci tarafından hazırlandı.

En büyük katkı hız oldu: API, örnek veri, bileşenler, testler ve belgeler kısa sürede üretildi. Ajanlar denetimde de kullanıldı. Gemini'nin gereksinim denetiminde tahmini puan 47'den 83'e çıktı. Bu, modelin kendi tahminidir; gerçek not yerine geçmez.

Kullanılan istemler, hatalar ve düzeltmeler `AI-LOG.md` dosyasında, görev tanımları `docs/ai/` klasöründedir. Bu raporun metnini de öğrencinin isteğiyle Claude Code yazdı.

## 4. Yapay zekânın yetersiz kaldığı noktalar

- **Çalıştırmadan emin olma:** Tip kontrolünden geçen kod tarayıcıda hata verebildi. En önemli hatalar kod okunarak değil, site çalıştırılarak bulundu.
- **Yanıltıcı testler:** İlk doğrulama testleri uygulamanın kodunu değil, test dosyasına kopyalanmış hâlini sınıyordu.
- **Eksik görev tanımı:** Bazı hatalar kodu yazan ajandan değil, görevi tanımlayan ajanın yanlış varsayımından çıktı.
- **Tekrarlanan kod ve güvenlik açığı:** Aynı kod dört dosyaya kopyalanmıştı. Giriş sonrası yönlendirme de başka bir siteye gidebiliyordu. İkisi de incelemede düzeltildi.
- **Kendi işini denetleme:** Kodu yazan ve denetleyen model aynı olduğunda sonuç tek başına güvenilir değildir. Bulgular ayrıca test edildi.
- **Kota sınırı:** Gemini'nin kotası bir görevin ortasında bitti ve kod yarım kaldı.

## 5. Sonuç ve bilinen sınırlar

101 birim testi geçiyor. Güvenlik kuralları emülatörde 53 izin ve ret denemesiyle sınandı. Gerçek Firebase projesinde kayıt, giriş, sepet, sipariş, iptal, favori ve yorum denendi; şifre sıfırlama e-postası alındı.

- Ödeme bir simülasyondur; kartın yalnızca son 4 hanesi saklanır.
- Google, Apple ve telefonla giriş düğmeleri yalnızca görseldir; dil seçimi metinleri çevirmez.
- Fiyat tarayıcıda hesaplanır. Gerçek bir üründe tutar sunucuda doğrulanmalıdır.
- İlan fotoğrafları Wikimedia Commons'tan otomatik seçildiği için bazıları ilana tam uymaz.

Bu projeden çıkan en önemli ders şudur: yapay zekâ kodu hızlı yazar, ama doğru çalıştığı ancak uygulama çalıştırılıp denenerek anlaşılır.
