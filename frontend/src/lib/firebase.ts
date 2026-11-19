let app: any = null
let auth: any = null

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

if (firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId) {
  const init = async () => {
    try {
      // @ts-expect-error firebase is an optional dependency
      const mod: any = await import('firebase/app')
      // @ts-expect-error firebase is an optional dependency
      const authMod: any = await import('firebase/auth')
      app = mod.initializeApp(firebaseConfig)
      auth = authMod.getAuth(app)
    } catch { /* firebase not available */ }
  }
  init()
}

export { app, auth }
