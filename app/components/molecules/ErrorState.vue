<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'

/** MOLECULE — hata durumu ve tekrar dene eylemi. */
withDefaults(
  defineProps<{
    title?: string
    message?: string
    retryLabel?: string
  }>(),
  {
    title: 'Bir sorun oluştu',
    message: 'Veriler yüklenirken bir hata meydana geldi. Lütfen tekrar deneyin.',
    retryLabel: 'Tekrar dene',
  },
)

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div role="alert" class="flex flex-col items-center justify-center px-6 py-16 text-center">
    <AppIcon name="CircleAlert" :size="42" :stroke-width="1.5" class="text-brand" />
    <h2 class="mt-4 text-xl font-semibold text-ink">{{ title }}</h2>
    <p class="mt-2 max-w-md text-sm text-muted">{{ message }}</p>
    <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
      <BaseButton variant="outline" @click="emit('retry')">{{ retryLabel }}</BaseButton>
      <slot />
    </div>
  </div>
</template>
