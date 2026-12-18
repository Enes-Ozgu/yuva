<script setup lang="ts">
/** Original, hand-drawn tab illustrations (no third-party artwork). */
defineProps<{ name: 'all' | 'homes' | 'experiences' | 'services'; active?: boolean }>()
</script>

<template>
  <svg viewBox="0 0 48 48" class="h-10 w-10 transition-transform duration-200 group-hover:scale-110" :class="active && 'scale-110'" aria-hidden="true">
    <!-- Hepsi: pusula + harita kartı -->
    <g v-if="name === 'all'">
      <rect x="6" y="10" width="30" height="30" rx="6" fill="#FFE3D6" stroke="#E86A4A" stroke-width="2" />
      <path d="M12 18h18M12 24h12M12 30h15" stroke="#E86A4A" stroke-width="2" stroke-linecap="round" />
      <circle cx="33" cy="31" r="10" fill="#fff" stroke="#3E6FD8" stroke-width="2.5" />
      <path d="m33 24 2.6 7L33 38l-2.6-7z" fill="#3E6FD8" />
      <circle cx="33" cy="31" r="1.6" fill="#fff" />
    </g>
    <!-- Evler: kırmızı çatılı taş ev -->
    <g v-else-if="name === 'homes'">
      <path d="M8 22 24 9l16 13" fill="#D9534F" stroke="#A23B37" stroke-width="2" stroke-linejoin="round" />
      <rect x="11" y="21" width="26" height="19" rx="2" fill="#F5E6CC" stroke="#8C6B45" stroke-width="2" />
      <rect x="20" y="28" width="8" height="12" rx="1.5" fill="#6B8E4E" />
      <rect x="14" y="25" width="5" height="5" rx="1" fill="#9FD3F2" />
      <rect x="29" y="25" width="5" height="5" rx="1" fill="#9FD3F2" />
      <path d="M6 40h36" stroke="#6B8E4E" stroke-width="2.5" stroke-linecap="round" />
    </g>
    <!-- Deneyimler: tepe bayrağı ve güneş -->
    <g v-else-if="name === 'experiences'">
      <circle cx="35" cy="13" r="6" fill="#FFC83D" />
      <path d="M4 40 18 18l8 12 5-7 13 17z" fill="#7CB66B" stroke="#4E8A3E" stroke-width="2" stroke-linejoin="round" />
      <path d="M18 18v-9" stroke="#5A4632" stroke-width="2" stroke-linecap="round" />
      <path d="M18 9h8l-2.5 3 2.5 3h-8z" fill="#E8453C" />
    </g>
    <!-- Hizmetler: şef şapkası -->
    <g v-else>
      <path d="M14 26c-4.5 0-7-3.2-7-6.6C7 15.6 10 13 13.6 13.4 15 9.6 19 7 24 7s9 2.6 10.4 6.4C38 13 41 15.6 41 19.4 41 22.8 38.5 26 34 26z" fill="#fff" stroke="#9AA3AF" stroke-width="2" />
      <rect x="14" y="25" width="20" height="12" rx="2" fill="#fff" stroke="#9AA3AF" stroke-width="2" />
      <path d="M14 33h20" stroke="#F28C28" stroke-width="3" />
      <path d="M10 41h28" stroke="#9AA3AF" stroke-width="2" stroke-linecap="round" />
    </g>
  </svg>
</template>
