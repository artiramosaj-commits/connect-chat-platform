import { create } from 'zustand'

interface FirebaseStore {
  firebaseUser: any | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  init: () => () => void
}

export const useFirebaseStore = create<FirebaseStore>((set) => ({
  firebaseUser: null,
  loading: false,
  signInWithGoogle: async () => {
    const { auth: fbAuth } = await import('../lib/firebase')
    if (!fbAuth) return
    // @ts-expect-error firebase is an optional dependency
    const mod: any = await import('firebase/auth')
    const provider = new mod.GoogleAuthProvider()
    const result = await mod.signInWithPopup(fbAuth, provider)
    set({ firebaseUser: result.user })
  },
  logout: async () => {
    const { auth: fbAuth } = await import('../lib/firebase')
    if (!fbAuth) return
    // @ts-expect-error firebase is an optional dependency
    const mod: any = await import('firebase/auth')
    await mod.signOut(fbAuth)
    set({ firebaseUser: null })
  },
  init: () => {
    import('../lib/firebase').then(({ auth: fbAuth }) => {
      if (!fbAuth) { set({ loading: false }); return }
      // @ts-expect-error firebase is an optional dependency
      import('firebase/auth').then((mod: any) => {
        mod.onAuthStateChanged(fbAuth, (user: any) => {
          set({ firebaseUser: user, loading: false })
        })
      })
    })
    return () => {}
  }
}))
