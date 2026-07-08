import type { ReactNode } from "react"
import {
  Home,
  LifeBuoy,
  Receipt,
  Settings,
  Shield,
  Users,
  DoorOpen,
} from "lucide-react"
import { PERMISSIONS } from "@/config/rbac"

export type NavItem = {
  title: string
  url: string
  icon?: ReactNode
  isActive?: boolean
  permission?: string
  anyPermission?: string[]
  items?: NavItem[]
}

export const sidebarNav: {
  main: NavItem[]
  adminMain: NavItem[]
  secondary: NavItem[]
} = {
  main: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <Home className="size-4" />,
      isActive: true,
    },
    {
      title: "My Rooms",
      url: "/rooms",
      icon: <DoorOpen className="size-4" />,
      permission: PERMISSIONS.ROOMS_CREATE,
    },
    {
      title: "Finance",
      url: "#",
      icon: <Receipt className="size-4" />,
      anyPermission: [PERMISSIONS.EXPENSES_READ, PERMISSIONS.REPORTS_READ],
      items: [
        { title: "Transactions", url: "/transactions", permission: PERMISSIONS.EXPENSES_READ },
        { title: "Budgets", url: "/budgets", permission: PERMISSIONS.EXPENSES_READ },
        { title: "Reports", url: "/reports", permission: PERMISSIONS.REPORTS_READ },
      ],
    },
    {
      title: "Management",
      url: "#",
      icon: <Users className="size-4" />,
      anyPermission: [PERMISSIONS.USERS_READ, PERMISSIONS.ROLES_READ],
      items: [
        { title: "Users", url: "/users", permission: PERMISSIONS.USERS_READ },
        { title: "Roles", url: "/roles", permission: PERMISSIONS.ROLES_READ },
      ],
    },
    {
      title: "Settings",
      url: "/settings",
      icon: <Settings className="size-4" />,
    },
  ],
  adminMain: [
    {
      title: "Admin",
      url: "#",
      icon: <Shield className="size-4" />,
      anyPermission: [PERMISSIONS.ROOMS_CREATE, PERMISSIONS.JOIN_REQUESTS_READ],
      items: [
        { title: "Rooms", url: "/admin/rooms", permission: PERMISSIONS.JOIN_REQUESTS_REVIEW },
        {
          title: "Join Requests",
          url: "/admin/join-requests",
          permission: PERMISSIONS.JOIN_REQUESTS_READ,
        },
      ],
    },
  ],
  secondary: [
    {
      title: "Support",
      url: "#",
      icon: <LifeBuoy className="size-4" />,
    },
  ],
}
