export const siteConfig = {
  appName: "FairShare",
  appTagline: "Fair expense sharing",
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api",
  googleClientId: (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "").replace(/^["']|["']$/g, ""),
  roleIds: {
    admin: import.meta.env.VITE_ADMIN_ID ?? "",
    room_manager: import.meta.env.VITE_ROOM_MANAGER_ID ?? "",
    member: import.meta.env.VITE_USER_ID ?? "",
    viewer: import.meta.env.VITE_VIEWER_ID ?? "",
  },
} as const
