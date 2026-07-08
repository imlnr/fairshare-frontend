/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_GOOGLE_CLIENT_ID: string
  readonly VITE_ADMIN_ID: string
  readonly VITE_ROOM_MANAGER_ID: string
  readonly VITE_USER_ID: string
  readonly VITE_VIEWER_ID: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
