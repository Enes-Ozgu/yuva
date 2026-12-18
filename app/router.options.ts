import type { RouterConfig } from '@nuxt/schema'

export default {
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 100 }
    if (to.path === from.path) return false
    return { top: 0 }
  },
} satisfies RouterConfig
