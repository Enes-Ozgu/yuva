<script setup lang="ts">
/** ATOM — özgün Yuva logosu (çatı altında yaprak/yuva işareti + metin). Link/route içermez. */
withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })
</script>

<template>
  <span class="inline-flex items-center gap-2 text-brand select-none">
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      class="shrink-0"
      aria-hidden="true"
    >
      <!-- Çatı -->
      <path
        d="M4 14.5 16 4.5l12 10"
        stroke="currentColor"
        stroke-width="2.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <!-- Yuva çanağı -->
      <path
        d="M7.5 17.5c0 5.2 3.8 9 8.5 9s8.5-3.8 8.5-9"
        stroke="currentColor"
        stroke-width="2.6"
        stroke-linecap="round"
      />
      <!-- Çatı altında yaprak motifi -->
      <path
        d="M16 21.5c0-4.2 2.4-7 6-7.5-.5 3.6-3.3 6-6 7.5Zm0 0c0-3.2-1.8-5.4-4.6-6 .4 2.8 2.4 4.8 4.6 6Z"
        fill="currentColor"
      />
    </svg>
    <span
      v-if="!compact"
      class="hidden text-[22px] leading-none font-bold tracking-tight lg:inline"
    >
      yuva
    </span>
  </span>
</template>
