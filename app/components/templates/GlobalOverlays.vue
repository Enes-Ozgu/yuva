<script setup lang="ts">
import ToastHost from '~/components/molecules/ToastHost.vue'
import AuthModal from '~/components/organisms/modals/AuthModal.vue'
import FiltersModal from '~/components/organisms/modals/FiltersModal.vue'
import LocaleModal from '~/components/organisms/modals/LocaleModal.vue'
import WishlistPickerModal from '~/components/organisms/modals/WishlistPickerModal.vue'
import ShareModal from '~/components/organisms/modals/ShareModal.vue'
import CartDrawer from '~/components/organisms/CartDrawer.vue'
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()
</script>

<!-- Tüm şablonlarda ortak: modallar, sepet çekmecesi ve bildirim (toast) alanı. ui store'u yönetir. -->
<template>
  <AuthModal :open="ui.modal === 'auth'" @close="ui.close()" />
  <FiltersModal :open="ui.modal === 'filters'" @close="ui.close()" />
  <LocaleModal :open="ui.modal === 'locale'" @close="ui.close()" />
  <WishlistPickerModal :open="ui.modal === 'wishlist-picker'" @close="ui.close()" />
  <ShareModal :open="ui.modal === 'share'" @close="ui.close()" />
  <CartDrawer />
  <ToastHost />
</template>
