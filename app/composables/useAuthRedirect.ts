import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import { useRoute } from 'vue-router'
import { safeRedirect } from '~/utils/redirect'

const AUTH_PATHS = new Set(['/login', '/register', '/forgot-password'])

export interface AuthRedirectOptions {
  fallbackToCurrent?: MaybeRefOrGetter<boolean>
}

export interface AuthRedirect {
  target: ComputedRef<string>
  query: ComputedRef<Record<string, string>>
}

/**
 * Kimlik doğrulama akışlarında güvenli yönlendirme hedefini (`target`) ve
 * bağlantılara taşınacak sorgu nesnesini (`query`) üretir.
 */
export function useAuthRedirect(options: AuthRedirectOptions = {}): AuthRedirect {
  const route = useRoute()

  const target = computed<string>(() => {
    const fromQuery = safeRedirect(route.query.redirect)
    if (fromQuery !== '/') return fromQuery

    if (toValue(options.fallbackToCurrent) && !AUTH_PATHS.has(route.path)) {
      return safeRedirect(route.fullPath)
    }

    return '/'
  })

  const query = computed<Record<string, string>>(() => {
    const result: Record<string, string> = {}
    if (target.value !== '/') {
      result.redirect = target.value
    }
    return result
  })

  return { target, query }
}
