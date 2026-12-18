/** Static content pages linked from the footer. All copy is original demo text. */
export interface InfoSection {
  heading: string
  body: string
  bullets?: string[]
}
export interface InfoPage {
  slug: string
  group: 'Destek' | 'Ev sahipliği' | 'Yuva' | 'Yasal'
  title: string
  intro: string
  icon: string
  sections: InfoSection[]
  cta?: { label: string; to: string }
}

export const INFO_PAGES: InfoPage[] = [
  // ---------------- Destek ----------------
  {
    slug: 'guvenlik',
    group: 'Destek',
    title: 'Güvenlik sorunları',
    icon: 'ShieldCheck',
    intro: 'Konaklamanız sırasında kendinizi güvende hissetmiyorsanız size hemen yardımcı olmak istiyoruz.',
    sections: [
      { heading: 'Acil bir durum mu var?', body: 'Hayati tehlike söz konusuysa önce yerel acil durum hattını arayın (Türkiye\'de 112). Ardından bize bildirin, rezervasyonunuzla ilgili tüm adımlarda yanınızda olalım.' },
      { heading: 'Güvenlik özelliklerimiz', body: 'Platformdaki her rezervasyon aşağıdaki önlemlerle korunur:', bullets: ['Kimliği doğrulanmış ev sahipleri ve misafirler', 'Ödemelerin yalnızca platform üzerinden yapılması', 'İlanlarda duman ve karbonmonoksit alarmı bilgisi', '7/24 ulaşılabilen güvenlik ekibi (demo)'] },
      { heading: 'Bir sorunu bildirin', body: 'İlan sayfasındaki ev sahibine mesaj butonunu kullanarak ya da Mesajlar sayfasından sorunu iletebilirsiniz. Bildirimler gizli tutulur.' },
    ],
    cta: { label: 'Mesajlarıma git', to: '/inbox' },
  },
  {
    slug: 'engelli-erisimi',
    group: 'Destek',
    title: 'Engelli erişimi',
    icon: 'Accessibility',
    intro: 'Herkesin seyahat edebilmesi için erişilebilir konaklamaları bulmayı kolaylaştırıyoruz.',
    sections: [
      { heading: 'Erişilebilirlik özellikleri', body: 'Ev sahipleri ilanlarında aşağıdaki özellikleri belirtebilir:', bullets: ['Basamaksız giriş', 'En az 81 cm genişliğinde kapılar', 'Tutunma barlı banyo', 'Tekerlekli sandalyeye uygun duş', 'Erişilebilir otopark'] },
      { heading: 'Ev sahibine sorun', body: 'Rezervasyon yapmadan önce ihtiyaçlarınızı ev sahibine mesajla iletmenizi öneririz. Fotoğraf ve ölçü isteyebilirsiniz.' },
      { heading: 'Web sitesi erişilebilirliği', body: 'Bu demo klavye ile gezinme, ekran okuyucu etiketleri (aria) ve yeterli renk kontrastı gözetilerek geliştirilmiştir.' },
    ],
  },
  {
    slug: 'iptal-secenekleri',
    group: 'Destek',
    title: 'İptal seçenekleri',
    icon: 'CalendarX',
    intro: 'Her ilanın iptal politikası ilan sayfasında ve ödeme ekranında açıkça gösterilir.',
    sections: [
      { heading: 'Esnek', body: 'Girişten 24 saat öncesine kadar ücretsiz iptal. Sonrasında ilk gece ücreti iade edilmez.' },
      { heading: 'Orta', body: 'Girişten 5 gün öncesine kadar ücretsiz iptal. Sonrasında ilk gece ve hizmet bedeli iade edilmez.' },
      { heading: 'Katı', body: 'Rezervasyondan sonraki 48 saat içinde ücretsiz iptal. Sonrasında toplam tutarın %50\'si iade edilir.' },
      { heading: 'Nasıl iptal ederim?', body: 'Seyahatler sayfasından rezervasyonu açın ve "Rezervasyonu iptal et" düğmesine dokunun. İade tutarı iptal anında hesaplanır.' },
    ],
    cta: { label: 'Seyahatlerime git', to: '/trips' },
  },
  {
    slug: 'komsuluk-sorunu',
    group: 'Destek',
    title: 'Komşuluk sorunu bildirin',
    icon: 'House',
    intro: 'Bölgenizdeki bir ilanla ilgili gürültü, park veya parti gibi bir sorun mu yaşıyorsunuz?',
    sections: [
      { heading: 'Neleri bildirebilirsiniz?', body: 'Topluluk ekibimiz şu konulardaki bildirimleri inceler:', bullets: ['Aşırı gürültü veya izinsiz partiler', 'Park ve trafik sorunları', 'Çöp ve atık sorunları', 'Güvenliği tehdit eden davranışlar'] },
      { heading: 'Süreç', body: 'Bildiriminizi aldıktan sonra ev sahibiyle iletişime geçer, gerekirse ilanı askıya alırız. Size 24 saat içinde dönüş yapılır (demo).' },
    ],
  },
  // ---------------- Ev sahipliği ----------------
  {
    slug: 'ev-sahibi-kaynaklari',
    group: 'Ev sahipliği',
    title: 'Ev sahibi kaynakları',
    icon: 'BookOpen',
    intro: 'İlk misafirinizden yüzüncü misafirinize kadar işinize yarayacak rehberler.',
    sections: [
      { heading: 'Başlangıç rehberi', body: 'İyi bir ilan için temel adımlar:', bullets: ['Gün ışığında, yatay ve geniş açılı fotoğraflar çekin', 'Başlıkta konumu ve öne çıkan özelliği belirtin', 'Takviminizi güncel tutun', 'Mesajlara 1 saat içinde yanıt verin'] },
      { heading: 'Fiyatlandırma', body: 'Bölgenizdeki benzer ilanları inceleyin, hafta içi ve hafta sonu için farklı fiyat belirleyin. 7 gece ve üzeri konaklamalarda haftalık indirim misafirleri cezbeder.' },
      { heading: 'Misafir deneyimi', body: 'Hoş geldin notu, yerel öneriler listesi ve temel ihtiyaç malzemeleri yüksek puan almanın en kolay yoludur.' },
    ],
    cta: { label: 'İlan oluşturmaya başla', to: '/become-a-host' },
  },
  {
    slug: 'topluluk-forumu',
    group: 'Ev sahipliği',
    title: 'Topluluk forumu',
    icon: 'MessagesSquare',
    intro: 'Dünyanın dört bir yanındaki ev sahipleriyle deneyimlerinizi paylaşın.',
    sections: [
      { heading: 'Popüler konular', body: 'Bu hafta en çok konuşulanlar:', bullets: ['Kapadokya\'da balon sezonu için fiyatlandırma', 'Uludağ\'da kış hazırlığı: şömine ve ısıtma kontrol listesi', 'Bodrum\'da havuz bakımı ipuçları', 'Yeni ev sahipleri için ilk 5 yorumu alma stratejileri'] },
      { heading: 'Topluluk kuralları', body: 'Saygılı olun, kişisel bilgi paylaşmayın ve reklam yapmayın. Kurallara uymayan gönderiler kaldırılır.' },
    ],
  },
  {
    slug: 'sorumlu-ev-sahipligi',
    group: 'Ev sahipliği',
    title: 'Sorumlu ev sahipliği',
    icon: 'Scale',
    intro: 'Misafirlerinize, komşularınıza ve şehrinize karşı sorumluluklarınız.',
    sections: [
      { heading: 'Yasal yükümlülükler', body: 'Kısa süreli kiralama yapmadan önce bulunduğunuz il ve ilçedeki izin ve vergi kurallarını kontrol edin. Gerekli belgeleri ilanınıza eklemeyi unutmayın.' },
      { heading: 'Güvenlik', body: 'Duman ve karbonmonoksit alarmı, ilk yardım çantası ve yangın söndürücü bulundurun; acil çıkışları misafirlerinize gösterin.' },
      { heading: 'Komşuluk', body: 'Ev kurallarınızda sessiz saatleri belirtin ve misafir sayısını sınırlayın.' },
    ],
  },
  {
    slug: 'ucretsiz-egitim',
    group: 'Ev sahipliği',
    title: 'Ücretsiz eğitime katılın',
    icon: 'GraduationCap',
    intro: 'Deneyimli Süper Ev Sahiplerinden canlı eğitimler.',
    sections: [
      { heading: 'Yaklaşan oturumlar', body: 'Tüm eğitimler çevrimiçi ve ücretsizdir (demo):', bullets: ['İlan fotoğrafçılığı 101: Telefonla profesyonel kareler', 'Akıllı fiyatlandırma ve sezon planlama', 'Misafir iletişimi: Hazır mesaj şablonları', 'Süper Ev Sahibi olma yolculuğu'] },
      { heading: 'Nasıl katılırım?', body: 'Hesabınızla giriş yaptıktan sonra oturum saatinde bildirim alırsınız.' },
    ],
    cta: { label: 'Ev sahipliğini keşfet', to: '/host' },
  },
  // ---------------- Yuva ----------------
  {
    slug: 'haber-merkezi',
    group: 'Yuva',
    title: 'Haber merkezi',
    icon: 'Newspaper',
    intro: 'Yuva\'dan son duyurular (demo içerik).',
    sections: [
      { heading: 'Kasım 2026: Konuma uygun fotoğraflar', body: 'İlan fotoğrafları artık ilgili konumda çekilmiş, özgür lisanslı görsellerden otomatik seçiliyor.' },
      { heading: 'Ekim 2026: Deneyimler yayında', body: 'Balon turlarından yemek atölyelerine, yerel ev sahipleriyle deneyimler artık rezerve edilebiliyor.' },
      { heading: 'Eylül 2026: Favori listeleri', body: 'Beğendiğiniz yerleri listelere kaydedip haritada görüntüleyebilirsiniz.' },
    ],
  },
  {
    slug: 'yeni-ozellikler',
    group: 'Yuva',
    title: 'Yeni özellikler',
    icon: 'Sparkles',
    intro: 'Bu sürümde neler var?',
    sections: [
      { heading: 'Misafirler için', body: 'Son eklenenler:', bullets: ['Harita ile senkron arama', 'Toplam fiyat gösterimi', 'Deneyim rezervasyonu', 'Ev sahibiyle uygulama içi mesajlaşma'] },
      { heading: 'Ev sahipleri için', body: '11 adımlı ilan oluşturma sihirbazı ve otomatik kaydedilen taslaklar.' },
    ],
  },
  {
    slug: 'kariyer',
    group: 'Yuva',
    title: 'Kariyer',
    icon: 'Briefcase',
    intro: 'Seyahati herkes için kolaylaştıran ekibe katılın (demo ilanlar).',
    sections: [
      { heading: 'Açık pozisyonlar', body: 'Şu anda aradığımız roller:', bullets: ['Frontend Geliştirici (Vue / TypeScript) — İstanbul, hibrit', 'Mobil Geliştirici (React Native) — Uzaktan', 'Ürün Tasarımcısı — İstanbul', 'Misafir Deneyimi Uzmanı — Antalya'] },
      { heading: 'Neden Yuva?', body: 'Esnek çalışma, yıllık seyahat bütçesi ve sürekli öğrenme kültürü.' },
    ],
  },
  {
    slug: 'yatirimcilar',
    group: 'Yuva',
    title: 'Yatırımcı ilişkileri',
    icon: 'ChartLine',
    intro: 'Yuva bir eğitim projesidir; bu sayfadaki bilgiler örnek amaçlıdır.',
    sections: [
      { heading: 'Proje hakkında', body: 'Yuva; Vue 3, TypeScript ve Pinia ile geliştirilmiş, backend\'siz çalışan bir konaklama pazaryeri demosudur.' },
      { heading: 'İletişim', body: 'Proje ile ilgili sorularınız için Yardım Merkezi\'ni kullanabilirsiniz.' },
    ],
  },
  {
    slug: 'hediye-kartlari',
    group: 'Yuva',
    title: 'Hediye kartları',
    icon: 'Gift',
    intro: 'Sevdiklerinize bir sonraki maceralarını hediye edin.',
    sections: [
      { heading: 'Nasıl çalışır?', body: 'Hediye kartları konaklamalarda ve deneyimlerde kullanılabilir, son kullanma tarihi yoktur (demo).', bullets: ['250 ₺ ile 25.000 ₺ arası tutar seçin', 'E-posta ile anında gönderin', 'Alıcı ödeme ekranında kodu girer'] },
    ],
  },
  // ---------------- Yasal ----------------
  {
    slug: 'gizlilik',
    group: 'Yasal',
    title: 'Gizlilik politikası',
    icon: 'Lock',
    intro: 'Bu demo hiçbir kişisel veriyi sunucuya göndermez.',
    sections: [
      { heading: 'Hangi veriler saklanır?', body: 'Hesap, favori, seyahat ve mesaj verileri yalnızca tarayıcınızın localStorage alanında tutulur. Tarayıcı verilerini sildiğinizde veya Giriş ve güvenlik sayfasından "Demo verilerini sıfırla" seçtiğinizde silinir.' },
      { heading: 'Üçüncü taraflar', body: 'Fotoğraflar Wikimedia Commons\'tan, avatarlar pravatar.cc\'den, harita karoları CARTO/OpenStreetMap\'ten yüklenir. Bu servisler standart web istekleri alır.' },
    ],
  },
  {
    slug: 'kosullar',
    group: 'Yasal',
    title: 'Hizmet koşulları',
    icon: 'FileText',
    intro: 'Yuva eğitim amaçlı bir arayüz demosudur; gerçek rezervasyon veya ödeme yapılmaz.',
    sections: [
      { heading: 'Kullanım', body: 'İlanlar, fiyatlar, ev sahipleri ve yorumlar uydurma demo verilerdir.' },
      { heading: 'Görseller', body: 'Fotoğraflar ilgili lisanslar (çoğunlukla CC BY / CC BY-SA) kapsamında kullanılır; yazar ve lisans bilgileri Görsel kaynakları sayfasındadır.' },
    ],
    cta: { label: 'Görsel kaynakları', to: '/credits' },
  },
]

export const getInfoPage = (slug: string): InfoPage | undefined => INFO_PAGES.find((p) => p.slug === slug)
