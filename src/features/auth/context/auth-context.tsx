import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { authApi } from "@/features/auth/api/auth-api"
import type { AuthUser } from "@/types/auth"

type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  loginWithGoogle: (idToken: string) => Promise<AuthUser>
  logout: () => void
  hasPermission: (permission: string) => boolean
  hasRole: (roleKey: string) => boolean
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
      async loginWithGoogle(idToken) {
        const result = await authApi.googleLogin(idToken)
        const nextUser = authApi.persistSession(result)
        setUser(nextUser)
        return nextUser
      },
      logout() {
        authApi.logout()
        setUser(null)
      },
      hasPermission(permission) {
        return user?.permissions.includes(permission) ?? false
      },
      hasRole(roleKey) {
        return user?.role.key === roleKey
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
