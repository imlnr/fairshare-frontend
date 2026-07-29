import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { googleLogout } from "@react-oauth/google"
import { authApi } from "@/features/auth/api/auth-api"
import type { AuthUser } from "@/types/auth"

type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  loginWithGoogle: (accessToken: string) => Promise<AuthUser>
  loginWithGoogleCode: (code: string, redirectUri: string) => Promise<AuthUser>
  refreshUser: () => Promise<AuthUser | null>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const token = authApi.getToken()
    if (!token) {
      setUser(null)
      return null
    }

    try {
      const profile = await authApi.getMe()
      setUser(profile)
      return profile
    } catch {
      authApi.logout()
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    const token = authApi.getToken()
    if (!token) {
      setIsLoading(false)
      return
    }

    void refreshUser().finally(() => setIsLoading(false))
  }, [refreshUser])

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
      async loginWithGoogleCode(code, redirectUri) {
        const result = await authApi.googleLoginWithCode(code, redirectUri)
        const nextUser = authApi.persistSession(result)
        setUser(nextUser)
        return nextUser
      },
      refreshUser,
      logout() {
        googleLogout()
        authApi.logout()
        setUser(null)
      },
    }),
    [user, isLoading, refreshUser]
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
