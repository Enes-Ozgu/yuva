# Görev 4c — Yükleme bitmeden yapılan değişiklikler

Tarayıcı testinde oturum açıkken doğrudan `/rooms/l5` açıldı; ilan "son görüntülenenler"e eklenmedi. `onMounted` içindeki `trackView`, hidrasyon sonrası yüklemeden önce çalışıyor: oturum ya da belge henüz yok, değişiklik kayboluyor.

1. `useUserDoc` da `whenReady()` sunsun (`useUserCollection`'daki ile aynı anlam).
2. `auth.ts`: SSR hidrasyonunda `init()` sonradan çalışır. `rooms/[id]/index.vue` görüntülemeyi hidrasyon ve `auth.init()` bittikten, `favorites` hazır olduktan sonra kaydetsin; bu sırada sayfa veya kullanıcı değiştiyse kaydetmesin.
3. Aynı nedenle `favorites` ve `cart` eylemleri (`createWishlist`, `addToWishlist`, `addStay`, `addExperience`, `remove` ...) `ready` değilken yapılan değişikliği kaybetmemeli: `useUserDoc`, yükleme sürerken `data` üzerinde yapılan yerel değişikliği sessizce ezmesin. En basit güvenli çözüm: ilgili düğmeler `ready` olana kadar `disabled`.

Son mesaj en çok 6 satır.
