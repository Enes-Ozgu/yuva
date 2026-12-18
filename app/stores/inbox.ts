import { defineStore } from 'pinia'
import { computed, watch } from 'vue'
import type { Conversation, ID, Notification } from '#shared/types'
import { uid } from '#shared/utils/random'
import { usePersisted } from '~/composables/usePersisted'
import { migrateLegacyUserData } from '~/utils/migrateUserData'
import { useAuthStore } from './auth'

interface InboxBucket {
  conversations: Conversation[]
  notifications: Notification[]
}

const emptyBucket = (): InboxBucket => ({
  conversations: [],
  notifications: [
    {
      id: uid('n'),
      title: "Yuva'ya hoş geldiniz",
      body: 'Profilinizi tamamlayarak ev sahiplerinin sizi daha iyi tanımasını sağlayın.',
      at: new Date().toISOString(),
      read: false,
    },
  ],
})

const HOST_REPLIES = [
  'Merhaba! Mesajınız için teşekkürler, sizi ağırlamak için sabırsızlanıyorum.',
  'Tabii ki, bu konuda yardımcı olabilirim. Başka bir sorunuz var mı?',
  'Giriş talimatlarını varışınızdan bir gün önce göndereceğim.',
  'Yakında çok güzel bir kahvaltı yeri var, adresini paylaşabilirim!',
]

/** Mesajlar ve bildirimler — yerel (localStorage) olarak saklanır. */
export const useInboxStore = defineStore('inbox', () => {
  migrateLegacyUserData()

  const auth = useAuthStore()
  const buckets = usePersisted<Record<ID, InboxBucket>>('inbox', {})

  const bucket = computed<InboxBucket | null>(() => {
    const id = auth.user?.id
    if (!id) return null
    return buckets.value[id] ?? null
  })

  watch(
    () => auth.user?.id,
    (id) => {
      if (id && !buckets.value[id]) buckets.value[id] = emptyBucket()
    },
    { immediate: true },
  )

  const b = (): InboxBucket => {
    const id = auth.user?.id
    if (!id) throw new Error('AUTH_REQUIRED')
    return (buckets.value[id] ??= emptyBucket())
  }

  const conversations = computed(() =>
    [...(bucket.value?.conversations ?? [])].sort((a, c) =>
      (c.messages.at(-1)?.at ?? '').localeCompare(a.messages.at(-1)?.at ?? ''),
    ),
  )

  const notifications = computed(() => bucket.value?.notifications ?? [])

  const unreadCount = computed(
    () =>
      conversations.value.filter((c) => c.unread).length +
      (bucket.value?.notifications.filter((n) => !n.read).length ?? 0),
  )

  function ensureConversation(listingId: ID, hostId: ID): Conversation {
    const bk = b()
    let c = bk.conversations.find((x) => x.listingId === listingId)
    if (!c) {
      c = { id: uid('c'), listingId, hostId, messages: [], unread: false }
      bk.conversations.unshift(c)
    }
    return c
  }

  function sendMessage(conversationId: ID, text: string): void {
    const c = b().conversations.find((x) => x.id === conversationId)
    if (!c || !text.trim()) return
    c.messages.push({ id: uid('m'), from: 'me', text: text.trim(), at: new Date().toISOString() })
    const reply = HOST_REPLIES[Math.floor(Math.random() * HOST_REPLIES.length)] ?? ''
    setTimeout(() => {
      c.messages.push({ id: uid('m'), from: 'host', text: reply, at: new Date().toISOString() })
    }, 1500)
  }

  function markRead(conversationId: ID): void {
    const c = b().conversations.find((x) => x.id === conversationId)
    if (c) c.unread = false
  }

  function markAllNotificationsRead(): void {
    b().notifications.forEach((n) => {
      n.read = true
    })
  }

  function addNotification(input: { title: string; body: string }): void {
    b().notifications.unshift({
      id: uid('n'),
      title: input.title,
      body: input.body,
      at: new Date().toISOString(),
      read: false,
    })
  }

  return {
    conversations,
    notifications,
    unreadCount,
    ensureConversation,
    sendMessage,
    markRead,
    markAllNotificationsRead,
    addNotification,
  }
})
