export type Role = {
  id: string
  key: string
  name: string
}

export type AuthUser = {
  id: string
  name: string
  email: string
  image?: string
  authProvider: "local" | "google" | "both"
  role: Role
  permissions: string[]
  isActive: boolean
  isEmailVerified: boolean
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
}

export type AuthResult = {
  user: AuthUser
  tokens: {
    accessToken: string
  }
}

export type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}
