import { siteConfig } from "@/config/site"

export const ROLE_KEYS = {
  ADMIN: "admin",
  ROOM_MANAGER: "room_manager",
  MEMBER: "member",
  VIEWER: "viewer",
} as const

export type RoleKey = (typeof ROLE_KEYS)[keyof typeof ROLE_KEYS]

export const ROLE_IDS: Record<RoleKey, string> = {
  admin: siteConfig.roleIds.admin,
  room_manager: siteConfig.roleIds.room_manager,
  member: siteConfig.roleIds.member,
  viewer: siteConfig.roleIds.viewer,
}

export const PERMISSIONS = {
  USERS_READ: "users:read",
  USERS_CREATE: "users:create",
  USERS_UPDATE: "users:update",
  USERS_DELETE: "users:delete",
  ROLES_READ: "roles:read",
  ROLES_MANAGE: "roles:manage",
  ROOMS_READ: "rooms:read",
  ROOMS_CREATE: "rooms:create",
  ROOMS_UPDATE: "rooms:update",
  ROOMS_DELETE: "rooms:delete",
  ROOMS_MANAGE_MEMBERS: "rooms:manage_members",
  EXPENSES_READ: "expenses:read",
  EXPENSES_CREATE: "expenses:create",
  EXPENSES_UPDATE: "expenses:update",
  EXPENSES_DELETE: "expenses:delete",
  REPORTS_READ: "reports:read",
  BILLS_READ: "bills:read",
  BILLS_GENERATE: "bills:generate",
  BILLS_REOPEN: "bills:reopen",
  PAYMENTS_READ: "payments:read",
  PAYMENTS_CREATE: "payments:create",
  JOIN_REQUESTS_READ: "join_requests:read",
  JOIN_REQUESTS_REVIEW: "join_requests:review",
  SIDEBAR_READ: "sidebar:read",
  SIDEBAR_MANAGE: "sidebar:manage",
} as const

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

const roleIdToKey = new Map(
  (Object.entries(ROLE_IDS) as [RoleKey, string][]).map(([key, id]) => [id, key])
)

export function resolveRoleKey(roleId: string, fallbackKey?: string): RoleKey | null {
  const fromEnv = roleIdToKey.get(roleId)
  if (fromEnv) return fromEnv

  if (
    fallbackKey === ROLE_KEYS.ADMIN ||
    fallbackKey === ROLE_KEYS.ROOM_MANAGER ||
    fallbackKey === ROLE_KEYS.MEMBER ||
    fallbackKey === ROLE_KEYS.VIEWER
  ) {
    return fallbackKey
  }

  return null
}

export function matchesRoleId(roleId: string, roleKey: RoleKey): boolean {
  const configuredId = ROLE_IDS[roleKey]
  return Boolean(configuredId && configuredId === roleId)
}
