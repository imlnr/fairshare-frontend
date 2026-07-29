import type { NavItem } from "@/config/navigation"
import type { SidebarMenuItem } from "@/features/sidebar/types"

type RbacChecks = {
  hasPermission: (permission: string) => boolean
  hasAnyPermission: (permissions: string[]) => boolean
}

function isNavItemVisible(item: NavItem, rbac: RbacChecks): boolean {
  if (item.permission && !rbac.hasPermission(item.permission)) {
    return false
  }

  if (item.anyPermission && !rbac.hasAnyPermission(item.anyPermission)) {
    return false
  }

  return true
}

export function filterNavItems(items: NavItem[], rbac: RbacChecks): NavItem[] {
  return items
    .map((item) => {
      if (item.items?.length) {
        const children = filterNavItems(item.items, rbac)
        if (children.length === 0) return null
        return { ...item, items: children }
      }

      return isNavItemVisible(item, rbac) ? item : null
    })
    .filter((item): item is NavItem => item !== null)
}

export function sidebarItemsToNav(items: SidebarMenuItem[] = []): NavItem[] {
  return items.map((item) => ({
    title: item.title,
    url: item.path,
    iconName: item.iconName,
    isActive: item.path === "/dashboard",
    permission: item.requiredPermission ?? undefined,
    items: item.items?.length ? sidebarItemsToNav(item.items) : undefined,
  }))
}
