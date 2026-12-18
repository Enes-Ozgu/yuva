# Görev 4g — Yeni cihazda giriş

Emülatörde doğrulandı: hesabı olan biri, tarayıcı verisi boş bir cihazda `/login` sayfasına e-postasını yazınca **kayıt** formuna düşüyor. `auth.emailExists()` Firebase modunda yalnızca bu cihazda görülen e-postaları bilir; "bilinmiyor" ile "hesap yok" aynı şey değildir. Formda şifre adımına geçecek bir bağlantı da yok.

Yalnızca `app/components/organisms/modals/AuthModal.vue` değişecek:

1. `continueEmail`: Firebase modunda (`auth.mode === 'firebase'`) her zaman `login` adımına geç. Yerel modda bugünkü davranış aynen kalsın (yerelde hesap listesi kesin bilinir).
2. `login` adımına "Hesabınız yok mu? Kaydolun" düğmesi ekle; `signup` adımına geçirsin, e-posta korunsun.
3. `signup` adımına "Zaten hesabınız var mı? Giriş yapın" düğmesi ekle; `login` adımına geçirsin, e-posta korunsun.
4. 2 ve 3'teki geçişlerde `form.password` temizlensin. `signup` gönderiminde `EXISTS` gelince `login` adımına geçiş sürsün ve "zaten bir hesap var" iletisi görünür kalsın (şu an `watch(step)` `submitError`'ı siliyor olabilir; kontrol et ve gerekirse düzelt).

Düğmeler `type="button"`, görünüm mevcut "Şifrenizi mi unuttunuz?" düğmesiyle aynı. Store'a ve diğer dosyalara dokunma. Son mesaj en çok 5 satır.
