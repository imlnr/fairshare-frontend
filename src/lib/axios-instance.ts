import axios from "axios"
import { siteConfig } from "@/config/site"
import { dedupeRequest } from "@/lib/dedupe-request"
import type { ApiResponse } from "@/types/auth"

const TOKEN_KEY = "fairshare_token"
const REMEMBER_KEY = "fairshare_remember"

function getTokenStore(remember?: boolean) {
  const shouldRemember =
    remember ?? (localStorage.getItem(REMEMBER_KEY) !== "0")
  return shouldRemember ? localStorage : sessionStorage
}

export const tokenStorage = {
  getRememberPreference: () => localStorage.getItem(REMEMBER_KEY) !== "0",

  setRememberPreference: (remember: boolean) => {
    localStorage.setItem(REMEMBER_KEY, remember ? "1" : "0")
    if (remember) {
      const sessionToken = sessionStorage.getItem(TOKEN_KEY)
      if (sessionToken) {
        localStorage.setItem(TOKEN_KEY, sessionToken)
        sessionStorage.removeItem(TOKEN_KEY)
      }
    } else {
      const localToken = localStorage.getItem(TOKEN_KEY)
      if (localToken) {
        sessionStorage.setItem(TOKEN_KEY, localToken)
        localStorage.removeItem(TOKEN_KEY)
      }
    }
  },

  get: () => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY),

  set: (token: string) => {
    const store = getTokenStore()
    const other = store === localStorage ? sessionStorage : localStorage
    other.removeItem(TOKEN_KEY)
    store.setItem(TOKEN_KEY, token)
  },

  clear: () => {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  },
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

// Collapse concurrent identical GETs (React StrictMode remounts, parallel hooks).
const originalGet = axiosInstance.get.bind(axiosInstance)
axiosInstance.get = ((url, config) => {
  const paramsKey = config?.params ? JSON.stringify(config.params) : ""
  return dedupeRequest(`GET:${String(url)}:${paramsKey}`, () => originalGet(url, config))
}) as typeof axiosInstance.get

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

