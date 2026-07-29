import { useMemo } from "react"
import { useAuth } from "@/features/auth/context/auth-context"
import {
  matchesRoleId,
  PERMISSIONS,
  resolveRoleKey,
  ROLE_KEYS,
  type Permission,
  type RoleKey,
} from "@/config/rbac"

export function useRbac() {
  const { user, isAuthenticated, isLoading } = useAuth()

  return useMemo(() => {
    const permissions = user?.permissions ?? []
    const roleId = user?.role.id ?? ""
    const roleKey = user
      ? resolveRoleKey(user.role.id, user.role.key)
      : null

    const hasPermission = (permission: Permission | string) =>
      permissions.includes(permission)

    const hasAnyPermission = (required: Array<Permission | string>) =>
      required.some((permission) => permissions.includes(permission))

    const hasAllPermissions = (required: Array<Permission | string>) =>
      required.every((permission) => permissions.includes(permission))

    const hasRole = (key: RoleKey) => {
      if (roleKey === key) return true
      if (roleId && matchesRoleId(roleId, key)) return true
      return user?.role.key === key
    }

    const hasRoleId = (id: string) => roleId === id

    const isAdmin = hasRole(ROLE_KEYS.ADMIN)
    const isRoomManager = hasRole(ROLE_KEYS.ROOM_MANAGER)
    const isMember = hasRole(ROLE_KEYS.MEMBER)
    const isViewer = hasRole(ROLE_KEYS.VIEWER)

    return {
      user,
      isAuthenticated,
      isLoading,
      roleId,
      roleKey,
      permissions,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      hasRole,
      hasRoleId,
      isAdmin,
      isRoomManager,
      isMember,
      isViewer,
      canReadUsers: hasPermission(PERMISSIONS.USERS_READ),
      canManageRooms: hasPermission(PERMISSIONS.ROOMS_CREATE),
      canUpdateRooms: hasPermission(PERMISSIONS.ROOMS_UPDATE),
      canManageMembers: hasPermission(PERMISSIONS.ROOMS_MANAGE_MEMBERS),
      canCreateExpenses: hasPermission(PERMISSIONS.EXPENSES_CREATE),
      canReadExpenses: hasPermission(PERMISSIONS.EXPENSES_READ),
      canGenerateBills: hasPermission(PERMISSIONS.BILLS_GENERATE),
      canReopenBills: hasPermission(PERMISSIONS.BILLS_REOPEN),
      canReadBills: hasPermission(PERMISSIONS.BILLS_READ),
      canRecordPayments: hasPermission(PERMISSIONS.PAYMENTS_CREATE),
      canReadPayments: hasPermission(PERMISSIONS.PAYMENTS_READ),
      canReadJoinRequests: hasPermission(PERMISSIONS.JOIN_REQUESTS_READ),
      canReviewJoinRequests: hasPermission(PERMISSIONS.JOIN_REQUESTS_REVIEW),
      canReadReports: hasPermission(PERMISSIONS.REPORTS_READ),
      canReadRoles: hasPermission(PERMISSIONS.ROLES_READ),
      canReadSidebar: hasPermission(PERMISSIONS.SIDEBAR_READ),
      canManageSidebar: hasPermission(PERMISSIONS.SIDEBAR_MANAGE),
    }
  }, [user, isAuthenticated, isLoading])
}
