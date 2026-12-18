import { ref, watch, type Ref } from 'vue'
import { collection, doc, getDocsFromServer, query, runTransaction, where } from 'firebase/firestore'
import { useAfterHydration } from './useAfterHydration'
import { useFirebase } from './useFirebase'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { formatFirestoreError, readLocalJson, toPlainObject, writeLocalJson } from '~/utils/firestore'

const PREFIX = 'yuva:'

export interface UseUserCollectionReturn<T extends { id: string }> {
  items: Ref<T[]>
  ready: Ref<boolean>
  error: Ref<string | null>
  whenReady: () => Promise<void>
  upsert: (item: T) => Promise<T>
  remove: (id: string) => Promise<void>
}

/**
 * Kullanıcıya ait belge koleksiyonu (`where('uid', '==', uid)`).
 * Firebase yoksa aynı arayüz localStorage ile çalışır.
 */
export function useUserCollection<T extends { id: string }>(name: string): UseUserCollectionReturn<T> {
  const items = ref<T[]>([]) as Ref<T[]>
  const ready = ref(false)
  const error = ref<string | null>(null)

  if (import.meta.server) {
    const serverFail = (): never => {
      throw new Error('CLIENT_ONLY')
    }
    return {
      items,
      ready,
      error,
      whenReady: () => Promise.resolve(),
      upsert: serverFail,
      remove: serverFail,
    }
  }

  const firebase = useFirebase()
  const auth = useAuthStore()
  const ui = useUiStore()

  const userKey = (uid: string): string => `${PREFIX}${name}:${uid}`
  let loadToken = 0
  let loadedUid: string | null | undefined = undefined
  let activeLoadUid: string | null | undefined = undefined
  let activeLoadPromise: Promise<void> | null = null

  async function load(uid: string | null): Promise<void> {
    const myToken = ++loadToken
    ready.value = false
    error.value = null

    if (!uid) {
      items.value = []
      loadedUid = null
      ready.value = true
      return
    }

    if (!firebase) {
      items.value = readLocalJson<T[]>(userKey(uid)) ?? []
      loadedUid = uid
      ready.value = true
      return
    }

    try {
      const q = query(collection(firebase.db, name), where('uid', '==', uid))
      const snap = await getDocsFromServer(q)
      if (myToken !== loadToken) return
      const loaded = snap.docs.map((d) => ({ ...(d.data() as Omit<T, 'id'>), id: d.id }) as T)
      items.value = loaded
      writeLocalJson(userKey(uid), loaded)
      loadedUid = uid
      ready.value = true
    } catch (e) {
      if (myToken !== loadToken) return
      items.value = readLocalJson<T[]>(userKey(uid)) ?? []
      const msg = formatFirestoreError(e, 'Kayıtlar buluttan okunamadı; yerel kopya kullanılıyor.')
      error.value = msg
      ui.toast(msg, 'error')
      console.warn(`[yuva] ${name} koleksiyonu okunamadı.`, e)
      loadedUid = uid
      ready.value = true
    }
  }

  function startLoad(uid: string | null): Promise<void> {
    if (ready.value && loadedUid === uid) return Promise.resolve()
    if (activeLoadPromise && activeLoadUid === uid) return activeLoadPromise
    activeLoadUid = uid
    const p = load(uid).finally(() => {
      if (activeLoadPromise === p) {
        activeLoadPromise = null
      }
    })
    activeLoadPromise = p
    return p
  }

  async function whenReady(): Promise<void> {
    while (true) {
      const currentUid = auth.user?.id ?? null
      if (!currentUid) return
      if (ready.value && loadedUid === currentUid) return
      await startLoad(currentUid)
    }
  }

  useAfterHydration(() => {
    watch(
      () => auth.user?.id ?? null,
      (uid) => {
        void startLoad(uid)
      },
      { immediate: true },
    )
  })

  async function upsert(item: T): Promise<T> {
    const uid = auth.user?.id
    if (!uid) throw new Error('AUTH_REQUIRED')

    await whenReady()
    if (auth.user?.id !== uid) throw new Error('AUTH_CHANGED')

    const prevItems = [...items.value]
    const clean = toPlainObject(item)
    const idx = items.value.findIndex((x) => x.id === clean.id)
    if (idx >= 0) {
      items.value.splice(idx, 1, clean)
    } else {
      items.value.unshift(clean)
    }
    writeLocalJson(userKey(uid), items.value)

    if (firebase) {
      try {
        await runTransaction(firebase.db, async (tx) => {
          tx.set(doc(firebase.db, name, clean.id), {
            ...clean,
            uid,
          })
        })
        error.value = null
      } catch (e) {
        if (auth.user?.id === uid) items.value = prevItems
        writeLocalJson(userKey(uid), prevItems)
        const msg = formatFirestoreError(e, 'Sunucuya ulaşılamadı, kaydedilemedi. Lütfen tekrar deneyin.')
        error.value = msg
        ui.toast(msg, 'error')
        console.warn(`[yuva] ${name}/${clean.id} yazılamadı.`, e)
        throw new Error(msg)
      }
    }

    return clean
  }

  async function remove(id: string): Promise<void> {
    const uid = auth.user?.id
    if (!uid) throw new Error('AUTH_REQUIRED')

    await whenReady()
    if (auth.user?.id !== uid) throw new Error('AUTH_CHANGED')

    const prevItems = [...items.value]
    items.value = items.value.filter((x) => x.id !== id)
    writeLocalJson(userKey(uid), items.value)

    if (firebase) {
      try {
        await runTransaction(firebase.db, async (tx) => {
          tx.delete(doc(firebase.db, name, id))
        })
        error.value = null
      } catch (e) {
        if (auth.user?.id === uid) items.value = prevItems
        writeLocalJson(userKey(uid), prevItems)
        const msg = formatFirestoreError(e, 'Sunucuya ulaşılamadı, kaydedilemedi. Lütfen tekrar deneyin.')
        error.value = msg
        ui.toast(msg, 'error')
        console.warn(`[yuva] ${name}/${id} silinemedi.`, e)
        throw new Error(msg)
      }
    }
  }

  return { items, ready, error, whenReady, upsert, remove }
}
