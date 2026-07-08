import { siteConfig } from "@/config/site"
import type { ApiResponse } from "@/types/auth"

const TOKEN_KEY = "spending_calc_token"

type RequestOptions = RequestInit & {
  params?: Record<string, string>
  auth?: boolean
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, auth = false, headers, ...init } = options

  const url = new URL(`${siteConfig.apiBaseUrl}${endpoint}`)
  if (params) {
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value))
  }

  const token = localStorage.getItem(TOKEN_KEY)
  const requestHeaders = new Headers(headers)
  requestHeaders.set("Content-Type", "application/json")

  if (auth && token) {
    requestHeaders.set("Authorization", `Bearer ${token}`)
  }

  const response = await fetch(url, {
    headers: requestHeaders,
    ...init,
  })

  const body = (await response.json()) as ApiResponse<T> | { success: false; message: string }

  if (!response.ok || !body.success) {
    throw new Error("message" in body ? body.message : "Request failed")
  }

  return body.data
}

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "GET" }),
  post: <T>(endpoint: string, body: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "POST", body: JSON.stringify(body) }),
  patch: <T>(endpoint: string, body: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "PATCH", body: JSON.stringify(body) }),
  put: <T>(endpoint: string, body: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "PUT", body: JSON.stringify(body) }),
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: "DELETE" }),
}
