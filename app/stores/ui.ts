import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Toast } from '#shared/types'

export type ModalKey = 'auth' | 'filters' | 'locale' | 'wishlist-picker' | 'share' | 'quick-view' | null

export const useUiStore = defineStore('ui', () => {
  const modal = ref<ModalKey>(null)
  const modalPayload = ref<Record<string, unknown>>({})
  const toasts = ref<Toast[]>([])
  /** After successful login, run this (e.g. save to wishlist). */
  const pendingAction = ref<(() => void) | null>(null)
  let seq = 0

  function open(key: Exclude<ModalKey, null>, payload: Record<string, unknown> = {}): void {
    modal.value = key
    modalPayload.value = payload
  }
  function close(): void {
    modal.value = null
    modalPayload.value = {}
  }
  function toast(message: string, kind: Toast['kind'] = 'info', ms = 3500): void {
    if (toasts.value.some((t) => t.kind === kind && t.message === message)) return
    const id = ++seq
    toasts.value.push({ id, message, kind })
    setTimeout(() => dismiss(id), ms)
  }
  function dismiss(id: number): void {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }
  function requireAuth(isLoggedIn: boolean, action: () => void): void {
    if (isLoggedIn) return action()
    pendingAction.value = action
    open('auth')
  }
  function flushPending(): void {
    const fn = pendingAction.value
    pendingAction.value = null
    fn?.()
  }

  return { modal, modalPayload, toasts, pendingAction, open, close, toast, dismiss, requireAuth, flushPending }
})
