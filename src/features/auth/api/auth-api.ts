import { apiClient, tokenStorage } from "@/lib/api-client"
import type { AuthResult, AuthUser } from "@/types/auth"

export const authApi = {
  getToken: () => tokenStorage.get(),

  login: (email: string, password: string) =>
    apiClient.post<AuthResult>("/auth/login", { email, password }),

  register: (name: string, email: string, password: string) =>
    apiClient.post<AuthResult>("/auth/register", { name, email, password }),

  googleLogin: (idToken: string) =>
    apiClient.post<AuthResult>("/auth/google", { idToken }),

  getMe: () => apiClient.get<AuthUser>("/auth/me", { auth: true }),

  persistSession: (result: AuthResult) => {
    tokenStorage.set(result.tokens.accessToken)
    return result.user
  },

  logout: () => {
    tokenStorage.clear()
  },
}
