import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'
import { isEmulatorEnabled } from '~/utils/firebase-config'

export interface FirebaseServices {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

const DEFAULT_EMULATOR_PROJECT_ID = 'demo-yuva'

let emulatorConnected = false

/**
 * Firebase'i .env'deki NUXT_PUBLIC_FIREBASE_* değerleriyle başlatır.
 * Değerler boşsa `$firebase` null olur ve store'lar yerel (localStorage) moda düşer.
 * Emülatör açıksa Auth (127.0.0.1:9099) ve Firestore (127.0.0.1:8080) emülatörüne bağlanır.
 */
export default defineNuxtPlugin(() => {
  const cfg = useRuntimeConfig().public.firebase
  const useEmulator = isEmulatorEnabled(cfg.useEmulator)
  const projectId = cfg.projectId.trim() || (useEmulator ? DEFAULT_EMULATOR_PROJECT_ID : '')
  const enabled = useEmulator || Boolean(cfg.apiKey && projectId && cfg.appId)

  if (!enabled) {
    console.info('[yuva] Firebase yapılandırılmadı → yerel mod (localStorage).')
    return { provide: { firebase: null as FirebaseServices | null } }
  }

  const app =
    getApps()[0] ??
    initializeApp({
      apiKey: useEmulator ? 'demo-api-key' : cfg.apiKey,
      authDomain: useEmulator
        ? `${projectId}.firebaseapp.com`
        : cfg.authDomain || `${projectId}.firebaseapp.com`,
      projectId,
      storageBucket: useEmulator ? '' : cfg.storageBucket,
      messagingSenderId: useEmulator ? '' : cfg.messagingSenderId,
      appId: useEmulator ? '1:0:web:demo' : cfg.appId,
    })

  const auth = getAuth(app)
  const db = getFirestore(app)

  if (useEmulator) {
    if (!emulatorConnected) {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
      connectFirestoreEmulator(db, '127.0.0.1', 8080)
      emulatorConnected = true
      console.info(
        `[yuva] Firebase emülatörüne bağlandı (${projectId}) → Auth 127.0.0.1:9099, Firestore 127.0.0.1:8080`,
      )
    }
  } else {
    console.info(`[yuva] Firebase bağlandı → ${projectId}`)
  }

  const services: FirebaseServices = { app, auth, db }
  return { provide: { firebase: services as FirebaseServices | null } }
})
