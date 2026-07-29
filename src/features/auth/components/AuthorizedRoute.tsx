import type { ReactNode } from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useRbac } from "@/hooks/use-rbac"
import type { Permission, RoleKey } from "@/config/rbac"

type AuthorizedRouteProps = {
  permission?: Permission | string
  anyPermission?: Array<Permission | string>
  allPermissions?: Array<Permission | string>
  role?: RoleKey
  anyRole?: RoleKey[]
  /** When true, pass if any role gate OR any permission gate matches (default: all provided gates must pass). */
  matchAny?: boolean
  redirectTo?: string
  children?: ReactNode
}

export function AuthorizedRoute({
  permission,
  anyPermission,
  allPermissions,
  role,
  anyRole,
  matchAny = false,
  redirectTo = "/dashboard",
  children,
}: AuthorizedRouteProps) {
  const {
    isLoading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
  } = useRbac()

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Loading...
      </div>
    )
  }

  const roleOk = role ? hasRole(role) : null
  const anyRoleOk = anyRole ? anyRole.some((item) => hasRole(item)) : null
  const permissionOk = permission ? hasPermission(permission) : null
  const anyPermissionOk = anyPermission ? hasAnyPermission(anyPermission) : null
  const allPermissionsOk = allPermissions ? hasAllPermissions(allPermissions) : null

  const checks = [roleOk, anyRoleOk, permissionOk, anyPermissionOk, allPermissionsOk].filter(
    (value): value is boolean => value !== null
  )

  const allowed =
    checks.length === 0
      ? true
      : matchAny
        ? checks.some(Boolean)
        : checks.every(Boolean)

  if (!allowed) {
    return <Navigate to={redirectTo} replace />
  }

  return children ? <>{children}</> : <Outlet />
}
