<script setup lang="ts">
import { onMounted } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useUserDataStore } from '~/stores/user-data'
import { relativeTime } from '#shared/utils/date'

definePageMeta({ name: 'notifications', requiresAuth: true, compactHeader: true, title: 'Bildirimler' })

const data = useUserDataStore()
onMounted(() => setTimeout(() => data.markAllNotificationsRead(), 1500))
</script>

<template>
  <div class="container-narrow max-w-[760px]! py-10">
    <h1 class="mb-8 text-[32px] font-semibold">Bildirimler</h1>
    <p v-if="!data.notifications.length" class="text-muted">Yeni bildiriminiz yok.</p>
    <ul class="divide-y divide-line">
      <li v-for="n in data.notifications" :key="n.id" class="flex gap-4 py-5">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-soft"><AppIcon name="Bell" :size="20" /></span>
        <div class="flex-1">
          <div class="flex items-center gap-2 font-semibold">
            {{ n.title }} <span v-if="!n.read" class="h-2 w-2 rounded-full bg-brand" />
          </div>
          <p class="text-muted">{{ n.body }}</p>
          <p class="mt-1 text-xs text-muted">{{ relativeTime(n.at) }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>
