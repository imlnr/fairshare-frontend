import { axiosInstance, tokenStorage } from "@/lib/axios-instance"
import type { AuthResult, AuthUser } from "@/types/auth"

export const authApi = {
  getToken: () => tokenStorage.get(),

  login: async (email: string, password: string) => {
    const { data } = await axiosInstance.post<AuthResult>("/auth/login", { email, password })
    return data
  },

  googleLogin: async (accessToken: string) => {
    const { data } = await axiosInstance.post<AuthResult>("/auth/google", { accessToken })
    return data
  },

  googleLoginWithCode: async (code: string, redirectUri: string) => {
    const { data } = await axiosInstance.post<AuthResult>("/auth/google", {
      code,
      redirectUri,
    })
    return data
  },

  getMe: async () => {
    const { data } = await axiosInstance.get<AuthUser>("/auth/me")
    return data
  },

  persistSession: (result: AuthResult) => {
    tokenStorage.set(result.tokens.accessToken)
    return result.user
  },

  logout: () => {
    tokenStorage.clear()
  },
}
