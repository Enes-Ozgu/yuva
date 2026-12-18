import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as fbUpdateProfile,
  type User as FbUser,
} from 'firebase/auth'
import { doc, getDocFromServer, setDoc } from 'firebase/firestore'
import type { User } from '#shared/types'
import { usePersisted } from '~/composables/usePersisted'
import { useAfterHydration } from '~/composables/useAfterHydration'
import { useFirebase } from '~/composables/useFirebase'
import { useUiStore } from './ui'
import { formatFirestoreError } from '~/utils/firestore'
import { uid } from '#shared/utils/random'

interface StoredAccount {
  user: User
  /** Yalnızca yerel demo modu — gerçek uygulamada şifre asla istemcide tutulmaz. */
  passwordHash: string
}

export class AuthError extends Error {
  constructor(
    message: string,
    public code: 'EXISTS' | 'INVALID' | 'OTHER' = 'OTHER',
  ) {
    super(message)
  }
}

const hash = async (s: string): Promise<string> => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const DEMO_EMAIL = 'demo@yuva.dev'
export const DEMO_PASSWORD = 'demo1234'

const demoProfile = (id: string): User => ({
  id,
  firstName: 'Demo',
  lastName: 'Kullanıcı',
  email: DEMO_EMAIL,
  avatar: 'https://i.pravatar.cc/150?img=12',
  joinedYear: 2024,
  about: 'Seyahat etmeyi ve yeni kültürler keşfetmeyi seven bir gezgin.',
  isHost: false,
})

const fbMessage = (code: string): string =>
  ({
    'auth/invalid-credential': 'E-posta veya şifre hatalı.',
    'auth/wrong-password': 'E-posta veya şifre hatalı.',
    'auth/user-not-found': 'E-posta veya şifre hatalı.',
    'auth/email-already-in-use': 'Bu e-posta ile kayıtlı bir hesap zaten var. Lütfen giriş yapın.',
    'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
    'auth/too-many-requests': 'Çok fazla deneme yapıldı, lütfen biraz sonra tekrar deneyin.',
    'auth/network-request-failed': 'Ağ hatası — internet bağlantınızı kontrol edin.',
    'auth/operation-not-allowed': 'Firebase Console\'da E-posta/Şifre girişini etkinleştirin.',
  })[code] ?? `Giriş yapılamadı (${code}).`

const errCode = (e: unknown): string => (typeof e === 'object' && e && 'code' in e ? String((e as { code: unknown }).code) : '')

/**
 * Kimlik doğrulama store'u.
 * - Firebase yapılandırıldıysa: Firebase Authentication (e-posta/şifre) + profil Firestore `users/{uid}`.
 * - Yapılandırılmadıysa: yerel demo modu (hesaplar localStorage'da).
 * Diğer store'lar ve sayfalar iki modu ayırt etmez; yalnızca `user`, `isLoggedIn`, `login()`… kullanır.
 */
export const useAuthStore = defineStore('auth', () => {
  const firebase = useFirebase()
  const mode = firebase ? ('firebase' as const) : ('local' as const)

  // ----- yerel mod -----
  const accounts = usePersisted<Record<string, StoredAccount>>('accounts', {})
  const currentEmail = usePersisted<string | null>('session', null)

  // ----- firebase modu -----
  const fbUser = ref<User | null>(null)
  const syncError = ref<string | null>(null)
  /** Bu cihazda daha önce görülen e-postalar (Firebase e-posta numaralandırma koruması nedeniyle). */
  const knownEmails = usePersisted<string[]>('known-emails', [DEMO_EMAIL])
  /** Profil önbelleği — Firestore kapalı/erişilemez olsa bile profil düzenleme çalışır. */
  const profiles = usePersisted<Record<string, User>>('profiles', {})

  const user = computed<User | null>(() =>
    mode === 'firebase'
      ? fbUser.value
      : currentEmail.value
        ? (accounts.value[currentEmail.value]?.user ?? null)
        : null,
  )
  const isLoggedIn = computed(() => !!user.value)

  const emailExists = (email: string): boolean => {
    const key = email.toLowerCase().trim()
    return mode === 'firebase' ? knownEmails.value.includes(key) : !!accounts.value[key]
  }

  // ---------- Firebase yardımcıları ----------
  async function loadProfile(u: FbUser): Promise<User> {
    const email = (u.email ?? '').toLowerCase()
    let profile: User | undefined = profiles.value[u.uid]
    let readSucceeded = false
    let remoteExists = false
    try {
      const snap = await getDocFromServer(doc(firebase!.db, 'users', u.uid))
      readSucceeded = true
      remoteExists = snap.exists()
      if (remoteExists) profile = { ...(snap.data() as User), id: u.uid }
      syncError.value = null
    } catch (e) {
      const msg = formatFirestoreError(e, 'Profil buluttan okunamadı; yerel önbellek kullanılıyor.')
      syncError.value = msg
      useUiStore().toast(msg, 'error')
      console.warn('[yuva] Firestore profili okunamadı, yerel önbellek kullanılıyor.', e)
    }
    if (!profile) {
      const [first = '', ...rest] = (u.displayName ?? '').split(' ')
      profile =
        email === DEMO_EMAIL
          ? demoProfile(u.uid)
          : { id: u.uid, firstName: first || email.split('@')[0] || 'Misafir', lastName: rest.join(' '), email, avatar: '', joinedYear: new Date().getFullYear(), isHost: false }
      if (readSucceeded && !remoteExists) {
        // Çevrimdışıyken setDoc sonuçlanmayabileceği için init()'i bekletmeden arka planda yaz.
        void saveProfile(profile)
      }
    }
    if (readSucceeded) {
      profiles.value[u.uid] = profile
    }
    if (!knownEmails.value.includes(email)) knownEmails.value.push(email)
    return profile
  }

  async function saveProfile(p: User): Promise<void> {
    profiles.value[p.id] = p
    if (!firebase) return
    try {
      await setDoc(doc(firebase.db, 'users', p.id), JSON.parse(JSON.stringify(p)), { merge: true })
      syncError.value = null
    } catch (e) {
      const msg = formatFirestoreError(e, 'Profil buluta kaydedilemedi; yerel kopya korundu.')
      syncError.value = msg
      useUiStore().toast(msg, 'error')
      console.warn('[yuva] Firestore profili yazılamadı.', e)
    }
  }

  const ready = ref(false)
  let initPromise: Promise<void> | null = null

  /** Uygulama açılışında oturumu geri yükler; tek seferliktir, tekrar çağrılabilir. */
  function init(): Promise<void> {
    if (import.meta.server) return Promise.resolve()
    if (initPromise) return initPromise
    initPromise = new Promise<void>((resolve) => {
      useAfterHydration(() => {
        if (mode === 'local') {
          void ensureDemoAccount().finally(() => {
            ready.value = true
            resolve()
          })
          return
        }
        let first = true
        onAuthStateChanged(firebase!.auth, async (u) => {
          fbUser.value = u ? await loadProfile(u) : null
          if (first) {
            first = false
            ready.value = true
            resolve()
          }
        })
      })
    })
    return initPromise
  }

  async function ensureDemoAccount(): Promise<void> {
    if (accounts.value[DEMO_EMAIL]) return
    accounts.value[DEMO_EMAIL] = { passwordHash: await hash(DEMO_PASSWORD), user: demoProfile('u_demo') }
  }

  async function login(email: string, password: string): Promise<void> {
    const key = email.toLowerCase().trim()
    if (mode === 'local') {
      const acc = accounts.value[key]
      if (!acc || acc.passwordHash !== (await hash(password))) throw new AuthError('E-posta veya şifre hatalı.', 'INVALID')
      currentEmail.value = key
      return
    }
    try {
      const cred = await signInWithEmailAndPassword(firebase!.auth, key, password)
      fbUser.value = await loadProfile(cred.user)
    } catch (e) {
      const code = errCode(e)
      // Demo hesabı Firebase projesinde yoksa ilk girişte otomatik oluştur.
      if (key === DEMO_EMAIL && password === DEMO_PASSWORD && ['auth/invalid-credential', 'auth/user-not-found'].includes(code)) {
        const cred = await createUserWithEmailAndPassword(firebase!.auth, key, password)
        fbUser.value = await loadProfile(cred.user)
        return
      }
      throw new AuthError(fbMessage(code), code === 'auth/invalid-credential' ? 'INVALID' : 'OTHER')
    }
  }

  async function signup(data: { firstName: string; lastName: string; email: string; password: string }): Promise<void> {
    const key = data.email.toLowerCase().trim()
    const base = { firstName: data.firstName.trim(), lastName: data.lastName.trim(), email: key, avatar: '', joinedYear: new Date().getFullYear(), isHost: false }
    if (mode === 'local') {
      if (accounts.value[key]) throw new AuthError('Bu e-posta ile kayıtlı bir hesap zaten var.', 'EXISTS')
      accounts.value[key] = { passwordHash: await hash(data.password), user: { id: uid('u'), ...base } }
      currentEmail.value = key
      return
    }
    try {
      const cred = await createUserWithEmailAndPassword(firebase!.auth, key, data.password)
      await fbUpdateProfile(cred.user, { displayName: `${base.firstName} ${base.lastName}` })
      const profile: User = { id: cred.user.uid, ...base }
      void saveProfile(profile)
      if (!knownEmails.value.includes(key)) knownEmails.value.push(key)
      fbUser.value = profile
    } catch (e) {
      const code = errCode(e)
      if (code === 'auth/email-already-in-use' && !knownEmails.value.includes(key)) knownEmails.value.push(key)
      throw new AuthError(fbMessage(code), code === 'auth/email-already-in-use' ? 'EXISTS' : 'OTHER')
    }
  }

  function updateProfile(patch: Partial<Omit<User, 'id' | 'email'>>): void {
    if (mode === 'local') {
      const key = currentEmail.value
      const acc = key ? accounts.value[key] : undefined
      if (acc) acc.user = { ...acc.user, ...patch }
      return
    }
    if (!fbUser.value) return
    fbUser.value = { ...fbUser.value, ...patch }
    void saveProfile(fbUser.value)
  }

  /**
   * Şifre sıfırlama bağlantısı gönderir (yerel modda simüle eder).
   * Güvenlik gereği hesabın var olup olmadığını açığa vurmaz.
   */
  async function resetPassword(email: string): Promise<void> {
    const key = email.toLowerCase().trim()
    if (!key || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key)) {
      throw new AuthError('Geçerli bir e-posta adresi girin.', 'INVALID')
    }
    if (mode === 'local') {
      await new Promise((r) => setTimeout(r, 300))
      return
    }
    try {
      await sendPasswordResetEmail(firebase!.auth, key)
    } catch (e) {
      const code = errCode(e)
      if (code === 'auth/user-not-found') return
      if (code === 'auth/invalid-email') throw new AuthError('Geçerli bir e-posta adresi girin.', 'INVALID')
      if (code === 'auth/too-many-requests' || code === 'auth/network-request-failed') {
        throw new AuthError(fbMessage(code), 'OTHER')
      }
    }
  }

  const beforeLogoutHooks = new Set<() => Promise<void>>()

  /** Çıkış yapılmadan önce bekleyen yazmaları tamamlamak için kanca kaydeder. */
  function onBeforeLogout(fn: () => Promise<void>): () => void {
    beforeLogoutHooks.add(fn)
    return () => {
      beforeLogoutHooks.delete(fn)
    }
  }

  async function logout(): Promise<void> {
    if (beforeLogoutHooks.size > 0) {
      const tasks = [...beforeLogoutHooks].map((fn) => fn().catch(() => undefined))
      let timer: ReturnType<typeof setTimeout> | undefined
      await Promise.race([
        Promise.allSettled(tasks),
        new Promise<void>((resolve) => {
          timer = setTimeout(resolve, 2000)
        }),
      ])
      if (timer !== undefined) clearTimeout(timer)
    }

    if (mode === 'local') {
      currentEmail.value = null
    } else {
      fbUser.value = null
      await signOut(firebase!.auth)
    }
  }

  return {
    mode,
    user,
    isLoggedIn,
    ready,
    syncError,
    emailExists,
    init,
    ensureDemoAccount,
    login,
    signup,
    resetPassword,
    updateProfile,
    onBeforeLogout,
    logout,
  }
})
