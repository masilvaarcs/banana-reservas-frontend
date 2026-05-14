import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  token: string | null
  refreshToken: string | null
  userName: string | null
  setAuth: (token: string, refreshToken: string, name: string) => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      refreshToken: null,
      userName: null,

      setAuth: (token, refreshToken, name) =>
        set({ token, refreshToken, userName: name }),

      logout: () => set({ token: null, refreshToken: null, userName: null }),

      // evita repetir a verificação de token em todo componente
      isAuthenticated: () => get().token !== null,
    }),
    {
      name: 'banana-auth',
    }
  )
)
