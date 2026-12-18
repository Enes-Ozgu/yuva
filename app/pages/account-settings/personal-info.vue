<script setup lang="ts">
import { ref } from 'vue'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import UserAvatar from '~/components/atoms/UserAvatar.vue'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'

definePageMeta({ name: 'account-personal', layout: 'account', middleware: 'auth', compactHeader: true, title: 'Kişisel bilgiler' })

const auth = useAuthStore()
const ui = useUiStore()

type Field = 'name' | 'phone' | 'about' | 'avatar'
const editing = ref<Field | null>(null)
const form = ref({ firstName: '', lastName: '', phone: '', about: '', avatar: '' })

const start = (f: Field): void => {
  const u = auth.user!
  form.value = { firstName: u.firstName, lastName: u.lastName, phone: u.phone ?? '', about: u.about ?? '', avatar: u.avatar }
  editing.value = f
}
const save = (): void => {
  const f = form.value
  if (editing.value === 'name' && (!f.firstName.trim() || !f.lastName.trim())) return ui.toast('Ad ve soyad gerekli', 'error')
  if (editing.value === 'phone' && f.phone && !/^\+?[\d\s()-]{10,}$/.test(f.phone)) return ui.toast('Geçerli bir telefon girin', 'error')
  auth.updateProfile({ firstName: f.firstName.trim(), lastName: f.lastName.trim(), phone: f.phone.trim() || undefined, about: f.about.trim() || undefined, avatar: f.avatar })
  editing.value = null
  ui.toast('Kaydedildi', 'success')
}
const onAvatar = (e: Event): void => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (file.size > 1_000_000) return ui.toast('Fotoğraf 1MB\'den küçük olmalı', 'error')
  const reader = new FileReader()
  reader.onload = () => (form.value.avatar = String(reader.result))
  reader.readAsDataURL(file)
}
</script>

<template>
  <div v-if="auth.user" class="container-narrow max-w-[1080px]! py-12">
    <Breadcrumb :items="[{ label: 'Hesap', to: '/account-settings' }, { label: 'Kişisel bilgiler' }]" />
    <h1 class="mb-10 text-[32px] font-semibold">Kişisel bilgiler</h1>
    <div class="grid gap-16 lg:grid-cols-[1fr_380px]">
      <div class="divide-y divide-line">
        <!-- Avatar -->
        <div class="py-6">
          <div class="flex justify-between">
            <h2>Profil fotoğrafı</h2>
            <button class="font-semibold underline" @click="editing === 'avatar' ? (editing = null) : start('avatar')">{{ editing === 'avatar' ? 'İptal' : 'Düzenle' }}</button>
          </div>
          <div class="mt-4 flex items-center gap-4">
            <UserAvatar :src="editing === 'avatar' ? form.avatar : auth.user.avatar" :first-name="auth.user.firstName" :size="64" />
            <template v-if="editing === 'avatar'">
              <label class="btn-outline cursor-pointer text-sm">Fotoğraf yükle <input type="file" accept="image/*" class="sr-only" @change="onAvatar" /></label>
              <button class="rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white" @click="save">Kaydet</button>
            </template>
          </div>
        </div>
        <!-- Name -->
        <div class="py-6">
          <div class="flex justify-between">
            <h2>Yasal ad</h2>
            <button class="font-semibold underline" @click="editing === 'name' ? (editing = null) : start('name')">{{ editing === 'name' ? 'İptal' : 'Düzenle' }}</button>
          </div>
          <p v-if="editing !== 'name'" class="text-muted">{{ auth.user.firstName }} {{ auth.user.lastName }}</p>
          <form v-else class="mt-4 space-y-4" @submit.prevent="save">
            <div class="grid gap-4 sm:grid-cols-2">
              <input v-model="form.firstName" class="input" placeholder="Ad" />
              <input v-model="form.lastName" class="input" placeholder="Soyadı" />
            </div>
            <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white">Kaydet</button>
          </form>
        </div>
        <!-- Email -->
        <div class="py-6">
          <h2>E-posta adresi</h2>
          <p class="text-muted">{{ auth.user.email.replace(/(.).+(@.+)/, '$1***$2') }}</p>
        </div>
        <!-- Phone -->
        <div class="py-6">
          <div class="flex justify-between">
            <h2>Telefon numarası</h2>
            <button class="font-semibold underline" @click="editing === 'phone' ? (editing = null) : start('phone')">{{ editing === 'phone' ? 'İptal' : auth.user.phone ? 'Düzenle' : 'Ekle' }}</button>
          </div>
          <p v-if="editing !== 'phone'" class="text-muted">{{ auth.user.phone || 'Sağlanmadı' }}</p>
          <form v-else class="mt-4 space-y-4" @submit.prevent="save">
            <input v-model="form.phone" type="tel" class="input" placeholder="+90 5xx xxx xx xx" />
            <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white">Kaydet</button>
          </form>
        </div>
        <!-- About -->
        <div class="py-6">
          <div class="flex justify-between">
            <h2>Hakkımda</h2>
            <button class="font-semibold underline" @click="editing === 'about' ? (editing = null) : start('about')">{{ editing === 'about' ? 'İptal' : 'Düzenle' }}</button>
          </div>
          <p v-if="editing !== 'about'" class="text-muted">{{ auth.user.about || 'Sağlanmadı' }}</p>
          <form v-else class="mt-4 space-y-4" @submit.prevent="save">
            <textarea v-model="form.about" rows="4" maxlength="450" class="input resize-none" />
            <button class="rounded-lg bg-ink px-6 py-3 font-semibold text-white">Kaydet</button>
          </form>
        </div>
      </div>
      <aside class="h-fit rounded-xl border border-line p-6">
        <AppIcon name="LockKeyhole" :size="40" class="text-brand" :stroke-width="1.4" />
        <h3 class="mt-4 text-lg font-semibold">Hangi bilgiler düzenlenebilir?</h3>
        <p class="mt-2 text-muted">İletişim bilgilerini ve kişisel ayrıntıları değiştirebilirsiniz. Bu demo verileri yalnızca tarayıcınızda saklar.</p>
        <hr class="my-6 border-line" />
        <AppIcon name="Eye" :size="40" class="text-brand" :stroke-width="1.4" />
        <h3 class="mt-4 text-lg font-semibold">Diğer kişilerle hangi bilgiler paylaşılır?</h3>
        <p class="mt-2 text-muted">Rezervasyon onaylandıktan sonra ev sahipleriyle yalnızca iletişim bilgileriniz paylaşılır.</p>
      </aside>
    </div>
  </div>
</template>
