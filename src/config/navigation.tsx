import {
  Home,
  LifeBuoy,
  Receipt,
  Settings,
  Shield,
  Users,
} from "lucide-react"

export const sidebarNav = {
  main: [
    {
      title: "Dashboard",
      url: "/",
      icon: <Home className="size-4" />,
      isActive: true,
    },
    {
      title: "Finance",
      url: "#",
      icon: <Receipt className="size-4" />,
      items: [
        { title: "Transactions", url: "/transactions" },
        { title: "Budgets", url: "/budgets" },
        { title: "Reports", url: "/reports" },
      ],
    },
    {
      title: "Management",
      url: "#",
      icon: <Users className="size-4" />,
      items: [
        { title: "Users", url: "/users" },
        { title: "Roles", url: "/roles" },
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
      items: [{ title: "Rooms", url: "/admin/rooms" }],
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
