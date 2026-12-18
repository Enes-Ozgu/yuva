import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as fbUpdateProfile,
  type User as FbUser,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import type { User } from '#shared/types'
import { usePersisted } from '~/composables/usePersisted'
import { useFirebase } from '~/composables/useFirebase'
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
    try {
      const snap = await getDoc(doc(firebase!.db, 'users', u.uid))
      if (snap.exists()) profile = { ...(snap.data() as User), id: u.uid }
    } catch (e) {
      console.warn('[yuva] Firestore profili okunamadı, yerel önbellek kullanılıyor.', e)
    }
    if (!profile) {
      const [first = '', ...rest] = (u.displayName ?? '').split(' ')
      profile =
        email === DEMO_EMAIL
          ? demoProfile(u.uid)
          : { id: u.uid, firstName: first || email.split('@')[0] || 'Misafir', lastName: rest.join(' '), email, avatar: '', joinedYear: new Date().getFullYear(), isHost: false }
      await saveProfile(profile)
    }
    profiles.value[u.uid] = profile
    if (!knownEmails.value.includes(email)) knownEmails.value.push(email)
    return profile
  }

  async function saveProfile(p: User): Promise<void> {
    profiles.value[p.id] = p
    if (!firebase) return
    try {
      await setDoc(doc(firebase.db, 'users', p.id), JSON.parse(JSON.stringify(p)), { merge: true })
    } catch (e) {
      console.warn('[yuva] Firestore profili yazılamadı.', e)
    }
  }

  let initPromise: Promise<void> | null = null

  /** Uygulama açılışında oturumu geri yükler; tek seferliktir, tekrar çağrılabilir. */
  function init(): Promise<void> {
    if (initPromise) return initPromise
    if (mode === 'local') {
      initPromise = ensureDemoAccount()
      return initPromise
    }
    initPromise = new Promise<void>((resolve) => {
      let first = true
      onAuthStateChanged(firebase!.auth, async (u) => {
        fbUser.value = u ? await loadProfile(u) : null
        if (first) {
          first = false
          resolve()
        }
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
      await saveProfile(profile)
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

  function logout(): void {
    if (mode === 'local') currentEmail.value = null
    else {
      fbUser.value = null
      void signOut(firebase!.auth)
    }
  }

  return { mode, user, isLoggedIn, emailExists, init, ensureDemoAccount, login, signup, updateProfile, logout }
})
