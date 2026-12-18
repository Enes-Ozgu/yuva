<script setup lang="ts">
import FocusTemplate from '~/components/templates/FocusTemplate.vue'
</script>

<!-- Header/footer olmadan tam ekran akışlar (ör. ilan oluşturma sihirbazı). -->
<template>
  <FocusTemplate>
    <slot />
  </FocusTemplate>
</template>
