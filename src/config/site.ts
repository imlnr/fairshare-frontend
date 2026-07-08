export const siteConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api",
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "",
} as const
