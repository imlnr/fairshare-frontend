import axios from "axios"
import { siteConfig } from "@/config/site"
import type { ApiResponse } from "@/types/auth"

const TOKEN_KEY = "spending_calc_token"

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const axiosInstance = axios.create({
  baseURL: siteConfig.apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
})

axiosInstance.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosInstance.interceptors.response.use(
  (response) => {
    const payload = response.data as ApiResponse<unknown> | unknown

    if (payload && typeof payload === "object" && "success" in payload) {
      const apiPayload = payload as ApiResponse<unknown>
      if (!apiPayload.success) {
        return Promise.reject(new Error(apiPayload.message || "Request failed"))
      }
      response.data = apiPayload.data
    }

    return response
  },
  (error: { response?: { data?: { message?: string } }; message?: string }) => {
    const message = error.response?.data?.message ?? error.message ?? "Request failed"
    return Promise.reject(new Error(message))
  }
)
