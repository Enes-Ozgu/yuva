import { getCurrentScope, nextTick, onScopeDispose, ref, watch, type Ref } from 'vue'
import { doc, getDocFromServer, serverTimestamp, setDoc } from 'firebase/firestore'
import { useAfterHydration } from './useAfterHydration'
import { useFirebase } from './useFirebase'
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'
import { formatFirestoreError, readLocalJson, toPlainObject, writeLocalJson } from '~/utils/firestore'

const PREFIX = 'yuva:'
const DEBOUNCE_MS = 400

export interface UseUserDocOptions<T> {
  /** Oturum açıldığında misafir/yerel veriyle uzak belgeyi birleştirmek için. */
  merge?: (local: T, remote: T | null) => T
  /** Oturum kapalıyken kullanılan localStorage anahtarı (ön eksiz). */
  guestKey?: string
  /** Oturum kapanınca veriyi başlangıç durumuna sıfırla (varsayılan: true). */
  resetOnLogout?: boolean
  /** Eski düz biçimdeki misafir verisini normalize etmek için (ör. CartItem[] → { items }). */
  parseGuest?: (raw: unknown) => T | null
}

export interface UseUserDocReturn<T> {
  data: Ref<T>
  ready: Ref<boolean>
  syncing: Ref<boolean>
  error: Ref<string | null>
  whenReady: () => Promise<void>
}

function createInitial<T>(initial: T | (() => T)): T {
  if (typeof initial === 'function') return (initial as () => T)()
  if (initial === null || typeof initial !== 'object') return initial
  return structuredClone(initial)
}

function stripMeta<T>(raw: Record<string, unknown>): T {
  const { updatedAt: _updatedAt, ...rest } = raw
  return rest as unknown as T
}

/**
 * Belge başına kullanıcı (`{collection}/{uid}`) senkron composable'ı.
 * Firebase yoksa aynı arayüz localStorage ile çalışır.
 */
export function useUserDoc<T extends object>(
  collectionName: string,
  initial: T | (() => T),
  options: UseUserDocOptions<T> = {},
): UseUserDocReturn<T> {
  const data = ref<T>(createInitial(initial)) as Ref<T>
  const ready = ref(false)
  const syncing = ref(false)
  const error = ref<string | null>(null)

  if (import.meta.server) {
    return { data, ready, syncing, error, whenReady: () => Promise.resolve() }
  }

  const firebase = useFirebase()
  const auth = useAuthStore()
  const ui = useUiStore()

  const userKey = (uid: string): string => `${PREFIX}${collectionName}:${uid}`
  const guestStorageKey = options.guestKey ? `${PREFIX}${options.guestKey}` : null
  const resetOnLogout = options.resetOnLogout ?? true

  let activeUid: string | null = null
  let loadedUid: string | null | undefined = undefined
  let activeLoadUid: string | null | undefined = undefined
  let activeLoadPromise: Promise<void> | null = null
  let remoteKnown = false
  let retryPromise: Promise<void> | null = null
  let retryUid: string | null = null
  let applyingRemote = false
  let dirtyWhileLoading = false
  let loadToken = 0
  let pendingTimer: ReturnType<typeof setTimeout> | undefined
  let pendingUid: string | null = null
  let pendingSnapshot: T | null = null

  function readGuest(): T | null {
    if (!guestStorageKey) return null
    const raw = readLocalJson<unknown>(guestStorageKey)
    if (raw === null) return null
    if (options.parseGuest) return options.parseGuest(raw)
    return raw as T
  }

  async function writeRemote(targetUid: string, payload: T): Promise<void> {
    if (!firebase) return
    syncing.value = true
    try {
      const clean = toPlainObject(payload)
      await setDoc(doc(firebase.db, collectionName, targetUid), {
        ...clean,
        updatedAt: serverTimestamp(),
      })
      if (activeUid === targetUid) error.value = null
    } catch (e) {
      const msg = formatFirestoreError(e, 'Değişiklikler buluta kaydedilemedi; yerel kopya korundu.')
      if (activeUid === targetUid) error.value = msg
      ui.toast(msg, 'error')
      console.warn(`[yuva] ${collectionName}/${targetUid} yazılamadı.`, e)
    } finally {
      syncing.value = false
    }
  }

  async function flushPending(): Promise<void> {
    if (!pendingTimer || !pendingUid || pendingSnapshot === null) return
    clearTimeout(pendingTimer)
    pendingTimer = undefined
    const targetUid = pendingUid
    const payload = pendingSnapshot
    pendingUid = null
    pendingSnapshot = null
    writeLocalJson(userKey(targetUid), payload)
    if (firebase && remoteKnown) await writeRemote(targetUid, payload)
  }

  auth.onBeforeLogout(() => flushPending())

  async function applyValue(nextVal: T): Promise<void> {
    applyingRemote = true
    data.value = nextVal
    await nextTick()
    applyingRemote = false
  }

  async function retryRemoteSync(targetUid: string): Promise<void> {
    if (!firebase || remoteKnown || activeUid !== targetUid || !ready.value) return
    if (retryPromise && retryUid === targetUid) return retryPromise

    const myToken = loadToken
    retryUid = targetUid
    syncing.value = true

    const run = async (): Promise<void> => {
      try {
        const snap = await getDocFromServer(doc(firebase.db, collectionName, targetUid))
        if (myToken !== loadToken || activeUid !== targetUid) return

        const remote = snap.exists() ? stripMeta<T>(snap.data()) : null
        const localCurrent = toPlainObject(data.value)
        const merged = options.merge ? options.merge(localCurrent, remote) : localCurrent

        remoteKnown = true
        error.value = null

        await applyValue(merged)
        if (myToken !== loadToken || activeUid !== targetUid) return
        writeLocalJson(userKey(targetUid), merged)
        if (options.merge && guestStorageKey) writeLocalJson(guestStorageKey, createInitial(initial))

        if (JSON.stringify(merged) !== JSON.stringify(remote)) {
          await writeRemote(targetUid, toPlainObject(merged))
        }
      } catch {
        // Uzak belge hâlâ okunamıyor; yerel kopya korunur, uzak yazma yapılmaz.
      } finally {
        if (myToken === loadToken) syncing.value = false
      }
    }

    const p = run().finally(() => {
      if (retryPromise === p) {
        retryPromise = null
        retryUid = null
      }
    })

    retryPromise = p
    return p
  }

  async function loadForUser(newUid: string | null, prevUid: string | null): Promise<void> {
    // Kullanıcı değişmeden önce eski uid için bekleyen yazmayı gönder.
    void flushPending()

    const myToken = ++loadToken
    const localBeforeLoad = toPlainObject(data.value)
    activeUid = newUid
    remoteKnown = false
    dirtyWhileLoading = false
    ready.value = false
    error.value = null

    if (!newUid) {
      if (prevUid && resetOnLogout) {
        const fresh = createInitial(initial)
        await applyValue(fresh)
        if (myToken !== loadToken) return
        if (guestStorageKey) writeLocalJson(guestStorageKey, fresh)
      } else {
        const guest = readGuest()
        const localCurrent = dirtyWhileLoading ? toPlainObject(data.value) : localBeforeLoad
        const nextVal =
          dirtyWhileLoading && options.merge
            ? options.merge(localCurrent, guest)
            : (guest ?? createInitial(initial))
        await applyValue(nextVal)
        if (myToken !== loadToken) return
        if (dirtyWhileLoading && guestStorageKey) writeLocalJson(guestStorageKey, nextVal)
      }
      loadedUid = null
      ready.value = true
      return
    }

    if (!firebase) {
      const stored = readLocalJson<T>(userKey(newUid))
      const localCurrent = dirtyWhileLoading ? toPlainObject(data.value) : localBeforeLoad
      const nextVal = options.merge
        ? options.merge(localCurrent, stored)
        : (stored ?? createInitial(initial))
      await applyValue(nextVal)
      if (myToken !== loadToken) return
      writeLocalJson(userKey(newUid), nextVal)
      if (options.merge && guestStorageKey) writeLocalJson(guestStorageKey, createInitial(initial))
      loadedUid = newUid
      ready.value = true
      return
    }

    syncing.value = true
    try {
      const snap = await getDocFromServer(doc(firebase.db, collectionName, newUid))
      if (myToken !== loadToken) return

      remoteKnown = true
      const remote = snap.exists() ? stripMeta<T>(snap.data()) : null
      const cached = readLocalJson<T>(userKey(newUid))
      const localCurrent = dirtyWhileLoading ? toPlainObject(data.value) : localBeforeLoad
      const nextVal = options.merge
        ? options.merge(localCurrent, remote)
        : (remote ?? cached ?? createInitial(initial))

      await applyValue(nextVal)
      if (myToken !== loadToken) return
      writeLocalJson(userKey(newUid), nextVal)
      if (options.merge && guestStorageKey) writeLocalJson(guestStorageKey, createInitial(initial))
      loadedUid = newUid
      ready.value = true

      // Misafir veya yükleme sırasındaki yerel veri uzak belgeyle birleştiyse uzak belgeyi güncelle.
      if (options.merge && JSON.stringify(nextVal) !== JSON.stringify(remote)) {
        void writeRemote(newUid, toPlainObject(nextVal))
      }
    } catch (e) {
      if (myToken !== loadToken) return
      remoteKnown = false
      const cached = readLocalJson<T>(userKey(newUid))
      const localCurrent = dirtyWhileLoading ? toPlainObject(data.value) : localBeforeLoad
      const fallback = options.merge
        ? options.merge(localCurrent, cached)
        : (cached ?? createInitial(initial))
      await applyValue(fallback)
      if (myToken !== loadToken) return
      const msg = formatFirestoreError(e, 'Veriler buluttan okunamadı; yerel kopya kullanılıyor.')
      error.value = msg
      ui.toast(msg, 'error')
      console.warn(`[yuva] ${collectionName}/${newUid} okunamadı.`, e)
      loadedUid = newUid
      ready.value = true
    } finally {
      if (myToken === loadToken) syncing.value = false
    }
  }

  function startLoad(uid: string | null): Promise<void> {
    if (ready.value && loadedUid === uid) return Promise.resolve()
    if (activeLoadPromise && activeLoadUid === uid) return activeLoadPromise
    activeLoadUid = uid
    const prevUid = activeUid
    const p = loadForUser(uid, prevUid).finally(() => {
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
      if (ready.value && loadedUid === currentUid) return
      await startLoad(currentUid)
    }
  }

  useAfterHydration(() => {
    if (firebase) {
      const onOnline = (): void => {
        if (activeUid && ready.value && !remoteKnown) {
          void retryRemoteSync(activeUid)
        }
      }
      window.addEventListener('online', onOnline)
      if (getCurrentScope()) {
        onScopeDispose(() => {
          window.removeEventListener('online', onOnline)
        })
      }
    }

    watch(
      () => auth.user?.id ?? null,
      (newUid) => {
        void startLoad(newUid)
      },
      { immediate: true },
    )

    watch(
      data,
      () => {
        if (applyingRemote) return
        if (!ready.value) {
          dirtyWhileLoading = true
          return
        }

        const snapshot = toPlainObject(data.value)
        const targetUid = activeUid

        if (!targetUid) {
          if (guestStorageKey) writeLocalJson(guestStorageKey, snapshot)
          return
        }

        // Yerel kopya her zaman anında korunur.
        writeLocalJson(userKey(targetUid), snapshot)

        if (!firebase) return

        if (!remoteKnown) {
          clearTimeout(pendingTimer)
          pendingTimer = undefined
          pendingUid = null
          pendingSnapshot = null
          void retryRemoteSync(targetUid)
          return
        }

        clearTimeout(pendingTimer)
        pendingUid = targetUid
        pendingSnapshot = snapshot
        pendingTimer = setTimeout(() => {
          pendingTimer = undefined
          const uidToWrite = pendingUid
          const payload = pendingSnapshot
          pendingUid = null
          pendingSnapshot = null
          if (uidToWrite && payload !== null) {
            void writeRemote(uidToWrite, payload)
          }
        }, DEBOUNCE_MS)
      },
      { deep: true },
    )
  })

  return { data, ready, syncing, error, whenReady }
}
