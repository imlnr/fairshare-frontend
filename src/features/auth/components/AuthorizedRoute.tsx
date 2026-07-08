import type { ReactNode } from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useRbac } from "@/hooks/use-rbac"
import type { Permission } from "@/config/rbac"
import type { RoleKey } from "@/config/rbac"

type AuthorizedRouteProps = {
  permission?: Permission | string
  anyPermission?: Array<Permission | string>
  allPermissions?: Array<Permission | string>
  role?: RoleKey
  anyRole?: RoleKey[]
  redirectTo?: string
  children?: ReactNode
}

export function AuthorizedRoute({
  permission,
  anyPermission,
  allPermissions,
  role,
  anyRole,
  redirectTo = "/",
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

  if (role && !hasRole(role)) {
    return <Navigate to={redirectTo} replace />
  }

  if (anyRole && !anyRole.some((item) => hasRole(item))) {
    return <Navigate to={redirectTo} replace />
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to={redirectTo} replace />
  }

  if (anyPermission && !hasAnyPermission(anyPermission)) {
    return <Navigate to={redirectTo} replace />
  }

  if (allPermissions && !hasAllPermissions(allPermissions)) {
    return <Navigate to={redirectTo} replace />
  }

  return children ? <>{children}</> : <Outlet />
}
