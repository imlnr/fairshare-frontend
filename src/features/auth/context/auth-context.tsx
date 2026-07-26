import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { googleLogout } from "@react-oauth/google"
import { authApi } from "@/features/auth/api/auth-api"
import type { AuthUser } from "@/types/auth"

type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  loginWithGoogle: (accessToken: string) => Promise<AuthUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = authApi.getToken()
    if (!token) {
      setIsLoading(false)
      return
    }

    authApi
      .getMe()
      .then((profile) => setUser(profile))
      .catch(() => authApi.logout())
      .finally(() => setIsLoading(false))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      async login(email, password) {
        const result = await authApi.login(email, password)
        const nextUser = authApi.persistSession(result)
        setUser(nextUser)
        return nextUser
      },
      async loginWithGoogle(accessToken) {
        const result = await authApi.googleLogin(accessToken)
        const nextUser = authApi.persistSession(result)
        setUser(nextUser)
        return nextUser
      },
      logout() {
        googleLogout()
        authApi.logout()
        setUser(null)
      },
    }),
    [user, isLoading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
