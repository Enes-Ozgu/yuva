<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import BaseModal from '~/components/molecules/BaseModal.vue'
import FormField from '~/components/molecules/FormField.vue'
import RatingInput from '~/components/molecules/RatingInput.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useFormValidation, validationRules } from '~/composables/useFormValidation'
import { useReviewsStore } from '~/stores/reviews'
import { useUiStore } from '~/stores/ui'
import type { UserReview } from '#shared/types'

/** ORGANISM — konaklama değerlendirme ekleme / düzenleme modalı. */
const props = withDefaults(
  defineProps<{
    open: boolean
    listingId: string
    orderId: string
    listingTitle?: string
    review?: UserReview | null
  }>(),
  {
    listingTitle: '',
    review: null,
  },
)
const emit = defineEmits<{ close: []; saved: [review: UserReview] }>()

const reviews = useReviewsStore()
const ui = useUiStore()
const saving = ref(false)
const submitError = ref('')

const form = reactive({
  rating: 0,
  text: '',
})

const validation = useFormValidation(form, {
  rating: [
    validationRules.custom((v) => Number.isInteger(v) && v >= 1 && v <= 5, 'Lütfen 1 ile 5 arasında bir puan seçin.'),
  ],
  text: [
    validationRules.required('Değerlendirme metni zorunludur.'),
    validationRules.custom((v) => v.trim().length >= 10, 'Yorum en az 10 karakter olmalıdır.'),
    validationRules.custom((v) => v.trim().length <= 1000, 'Yorum en fazla 1000 karakter olabilir.'),
  ],
})

watch(
  () => [props.open, props.review] as const,
  ([isOpen]) => {
    if (isOpen) {
      form.rating = props.review?.rating ?? 0
      form.text = props.review?.text ?? ''
      submitError.value = ''
      validation.reset()
    }
  },
  { immediate: true },
)

async function submit(): Promise<void> {
  if (saving.value) return
  submitError.value = ''
  if (!validation.validate()) return
  saving.value = true
  try {
    const saved = await reviews.save({
      id: props.review?.id,
      listingId: props.listingId,
      orderId: props.orderId,
      rating: form.rating,
      text: form.text,
    })
    ui.toast(props.review ? 'Yorumunuz güncellendi' : 'Değerlendirmeniz paylaşıldı', 'success')
    emit('saved', saved)
    emit('close')
  } catch (e) {
    submitError.value = e instanceof Error ? e.message : 'Değerlendirme kaydedilemedi.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <BaseModal :open="open" :title="review ? 'Yorumu düzenle' : 'Konaklamayı değerlendir'" size="md" @close="emit('close')">
    <form novalidate class="space-y-5 p-6" @submit.prevent="submit">
      <p v-if="listingTitle" class="text-sm font-medium text-muted">
        <span class="font-semibold text-ink">{{ listingTitle }}</span> için deneyiminizi paylaşın.
      </p>

      <FormField label="Genel puan" required :error="validation.fieldError('rating')">
        <template #default>
          <div class="pt-1">
            <RatingInput
              v-model="form.rating"
              label="Konaklama puanı"
              @update:model-value="validation.touch('rating')"
            />
          </div>
        </template>
      </FormField>

      <FormField
        label="Değerlendirmeniz"
        required
        :error="validation.fieldError('text')"
        :hint="`${form.text.trim().length} / 1000 karakter (en az 10)`"
      >
        <template #default="{ id, invalid, describedBy }">
          <textarea
            :id="id"
            v-model="form.text"
            rows="4"
            maxlength="1000"
            placeholder="Temizlik, konum, iletişim ve genel konaklama deneyiminiz nasıldı?"
            :aria-invalid="invalid || undefined"
            :aria-describedby="describedBy"
            class="input resize-none"
            :class="invalid && 'border-brand focus:border-brand focus:ring-brand'"
            @blur="validation.touch('text')"
          />
        </template>
      </FormField>

      <p v-if="submitError" role="alert" class="flex items-center gap-1.5 rounded-lg bg-brand/10 p-3 text-xs text-brand">
        <AppIcon name="CircleAlert" :size="15" class="shrink-0" />
        <span>{{ submitError }}</span>
      </p>

      <div class="flex justify-end gap-3 border-t border-line pt-4">
        <button type="button" class="btn-outline" :disabled="saving" @click="emit('close')">Vazgeç</button>
        <button type="submit" class="btn-brand" :disabled="saving">
          <BaseSpinner v-if="saving" size="sm" />
          <span v-else>{{ review ? 'Yorumu güncelle' : 'Yorumu yayınla' }}</span>
        </button>
      </div>
    </form>
  </BaseModal>
</template>
