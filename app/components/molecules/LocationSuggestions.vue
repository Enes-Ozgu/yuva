<script setup lang="ts">
import { ref, watch } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { POPULAR_DESTINATIONS } from '~/constants/catalog'
import { api } from '~/services/api'

const props = defineProps<{ term: string }>()
const emit = defineEmits<{ select: [value: string] }>()
const matches = ref<string[]>([])

watch(
  () => props.term,
  async (t) => {
    matches.value = t.trim() ? await api.locations(t) : []
  },
  { immediate: true },
)
</script>

<template>
  <div>
    <template v-if="!term.trim()">
      <div class="px-2 pb-2 text-xs font-semibold text-muted">Önerilen destinasyonlar</div>
      <button
        v-for="d in POPULAR_DESTINATIONS"
        :key="d.name"
        type="button"
        class="flex w-full items-center gap-4 rounded-xl p-2 text-left hover:bg-soft"
        @click="emit('select', d.name === 'Yakındaki yerler' ? '' : d.name)"
      >
        <span class="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-soft ring-1 ring-line">
          <AppIcon :name="d.icon" :size="26" />
        </span>
        <span>
          <span class="block">{{ d.name }}</span>
          <span class="block text-sm text-muted">{{ d.hint }}</span>
        </span>
      </button>
    </template>
    <template v-else>
      <button
        v-for="m in matches"
        :key="m"
        type="button"
        class="flex w-full items-center gap-4 rounded-xl p-2 text-left hover:bg-soft"
        @click="emit('select', m.split(',')[0] ?? m)"
      >
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-soft">
          <AppIcon name="MapPin" :size="22" />
        </span>
        {{ m }}
      </button>
      <p v-if="!matches.length" class="p-3 text-sm text-muted">"{{ term }}" için sonuç yok, yine de arayabilirsiniz.</p>
    </template>
  </div>
</template>
