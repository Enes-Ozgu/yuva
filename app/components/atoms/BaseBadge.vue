<script setup lang="ts">
/** ATOM — küçük sayı/rozet (ör. sepet adedi). */
defineProps<{ count: number }>()
</script>

<template>
  <span
    v-if="count > 0"
    class="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] leading-none font-bold text-white ring-2 ring-white"
    :aria-label="`${count} öğe`"
  >
    {{ count > 99 ? '99+' : count }}
  </span>
</template>
