<script setup lang="ts">
import { reactive, ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BaseSelect, { type SelectOption } from '~/components/atoms/BaseSelect.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BaseTextarea from '~/components/atoms/BaseTextarea.vue'
import FormField from '~/components/molecules/FormField.vue'
import { useFormValidation, validationRules } from '~/composables/useFormValidation'
import { usePageSeo } from '~/composables/usePageSeo'

definePageMeta({ name: 'contact', compactHeader: true, title: 'İletişim' })

usePageSeo({
  title: 'İletişim',
  description: 'Yuva destek ekibine soru, öneri ve geri bildirimlerinizi iletin.',
})

const TOPICS = [
  'Rezervasyon ve seyahat desteği',
  'İptal ve iade soruları',
  'Ev sahipliği hakkında',
  'Teknik geri bildirim',
  'Diğer',
] as const

const TOPIC_OPTIONS: SelectOption<string>[] = TOPICS.map((t) => ({ value: t, label: t }))

const form = reactive({
  name: '',
  email: '',
  topic: TOPICS[0] as string,
  message: '',
})

const validation = useFormValidation(form, {
  name: [
    validationRules.required('Ad soyad zorunludur.'),
    validationRules.minLength(3, 'En az 3 karakter girin.'),
  ],
  email: [
    validationRules.required('E-posta adresi zorunludur.'),
    validationRules.email('Geçerli bir e-posta adresi girin.'),
  ],
  topic: [validationRules.required('Lütfen bir konu seçin.')],
  message: [
    validationRules.required('Mesajınız zorunludur.'),
    validationRules.custom((v) => v.trim().length >= 15, 'Mesajınız en az 15 karakter olmalıdır.'),
    validationRules.custom((v) => v.trim().length <= 1500, 'Mesajınız en fazla 1500 karakter olabilir.'),
  ],
})

const submitting = ref(false)
const sent = ref(false)

async function submit(): Promise<void> {
  if (submitting.value) return
  if (!validation.validate()) return
  submitting.value = true
  try {
    await new Promise((r) => setTimeout(r, 450))
    sent.value = true
  } finally {
    submitting.value = false
  }
}

function resetAll(): void {
  form.name = ''
  form.email = ''
  form.topic = TOPICS[0]
  form.message = ''
  validation.reset()
  sent.value = false
}
</script>

<template>
  <div class="container-narrow max-w-[920px] py-12 pb-20">
    <div class="grid gap-12 md:grid-cols-[1fr_320px]">
      <section>
        <h1 class="text-3xl font-bold tracking-tight">İletişim</h1>
        <p class="mt-2 text-sm text-muted">
          Sorularınız veya geri bildirimleriniz için aşağıdaki formu doldurabilirsiniz.
        </p>

        <div role="note" class="mt-5 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AppIcon name="Info" :size="18" class="mt-0.5 shrink-0 text-amber-700" />
          <p>
            <b>Gönderim simülasyonu:</b> Bu iletişim formu yalnızca istemci tarafında doğrulama ve gönderim akışını gösterir; gerçek bir e-posta gönderilmez ve mesajınız sunucuya kaydedilmez.
          </p>
        </div>

        <div v-if="sent" class="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-600 text-white">
            <AppIcon name="CircleCheck" :size="24" />
          </span>
          <h2 class="mt-4 text-xl font-semibold text-emerald-950">Mesajınız alındı (simülasyon)</h2>
          <p class="mt-2 text-sm text-emerald-900">
            Form doğrulaması başarıyla tamamlandı. Bu bir demo uygulaması olduğu için gerçek bir destek bileti açılmamıştır.
          </p>
          <button type="button" class="btn-outline mt-6" @click="resetAll">Yeni mesaj yaz</button>
        </div>

        <form v-else novalidate class="mt-8 space-y-5" @submit.prevent="submit">
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField label="Ad soyad" required :error="validation.fieldError('name')">
              <template #default="{ id, invalid, describedBy }">
                <BaseInput
                  :id="id"
                  v-model="form.name"
                  autocomplete="name"
                  placeholder="Adınız Soyadınız"
                  :invalid="invalid"
                  :aria-describedby="describedBy"
                  @blur="validation.touch('name')"
                />
              </template>
            </FormField>

            <FormField label="E-posta" required :error="validation.fieldError('email')">
              <template #default="{ id, invalid, describedBy }">
                <BaseInput
                  :id="id"
                  v-model="form.email"
                  type="email"
                  autocomplete="email"
                  placeholder="ornek@eposta.com"
                  :invalid="invalid"
                  :aria-describedby="describedBy"
                  @blur="validation.touch('email')"
                />
              </template>
            </FormField>
          </div>

          <FormField label="Konu" required :error="validation.fieldError('topic')">
            <template #default="{ id, invalid, describedBy }">
              <BaseSelect
                :id="id"
                v-model="form.topic"
                :options="TOPIC_OPTIONS"
                :invalid="invalid"
                :aria-describedby="describedBy"
              />
            </template>
          </FormField>

          <FormField
            label="Mesajınız"
            required
            :error="validation.fieldError('message')"
            :hint="`${form.message.trim().length} / 1500 karakter (en az 15)`"
          >
            <template #default="{ id, invalid, describedBy }">
              <BaseTextarea
                :id="id"
                v-model="form.message"
                :rows="5"
                :maxlength="1500"
                placeholder="Size nasıl yardımcı olabiliriz?"
                :invalid="invalid"
                :aria-describedby="describedBy"
                @blur="validation.touch('message')"
              />
            </template>
          </FormField>

          <button type="submit" class="btn-brand px-8" :disabled="submitting">
            <BaseSpinner v-if="submitting" size="sm" />
            <span v-else>Mesajı gönder</span>
          </button>
        </form>
      </section>

      <aside class="space-y-6">
        <div class="rounded-2xl border border-line bg-soft/40 p-6 text-sm">
          <h2 class="font-semibold text-ink">Hızlı destek bağlantıları</h2>
          <ul class="mt-4 space-y-3">
            <li>
              <RouterLink to="/help" class="flex items-center gap-2 hover:underline">
                <AppIcon name="CircleHelp" :size="16" /> Sıkça sorulan sorular (Yardım Merkezi)
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/iade-kosullari" class="flex items-center gap-2 hover:underline">
                <AppIcon name="CalendarX" :size="16" /> İptal ve iade koşulları
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/gizlilik" class="flex items-center gap-2 hover:underline">
                <AppIcon name="Lock" :size="16" /> Gizlilik politikası
              </RouterLink>
            </li>
          </ul>
        </div>

        <div class="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
          <h2 class="font-semibold text-ink">İletişim bilgileri (Demo)</h2>
          <p class="mt-2">E-posta: destek@yuva.dev</p>
          <p class="mt-1">Çalışma saatleri: Hafta içi 09:00 – 18:00</p>
          <p class="mt-1">Konum: İstanbul, Türkiye</p>
        </div>
      </aside>
    </div>
  </div>
</template>
