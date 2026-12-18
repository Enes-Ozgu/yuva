<script setup lang="ts">
import { computed, useId } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'

/** MOLECULE — etiket, ipucu, hata mesajı ve benzersiz id bağlantısı sunan form alanı sarmalayıcı. */
const props = withDefaults(
  defineProps<{
    label?: string
    forId?: string
    hint?: string
    error?: string | null
    required?: boolean
    srOnlyLabel?: boolean
  }>(),
  {
    required: false,
    srOnlyLabel: false,
  },
)

const generatedId = useId()
const fieldId = computed(() => props.forId ?? generatedId)
const hintId = computed(() => `${fieldId.value}-hint`)
const errorId = computed(() => `${fieldId.value}-error`)
const describedBy = computed(() => {
  const ids: string[] = []
  if (props.error) ids.push(errorId.value)
  else if (props.hint) ids.push(hintId.value)
  return ids.length ? ids.join(' ') : undefined
})
</script>

<template>
  <div class="space-y-1.5">
    <label
      v-if="label"
      :for="fieldId"
      :class="srOnlyLabel ? 'sr-only' : 'block text-sm font-semibold text-ink'"
    >
      {{ label }}
      <span v-if="required && !srOnlyLabel" class="text-brand" aria-hidden="true">*</span>
    </label>

    <slot :id="fieldId" :invalid="Boolean(error)" :described-by="describedBy" />

    <p v-if="error" :id="errorId" role="alert" class="flex items-center gap-1 text-xs text-brand">
      <AppIcon name="CircleAlert" :size="14" class="shrink-0" />
      <span>{{ error }}</span>
    </p>
    <p v-else-if="hint" :id="hintId" class="text-xs text-muted">
      {{ hint }}
    </p>
  </div>
</template>
