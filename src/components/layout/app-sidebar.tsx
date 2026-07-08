import { Link } from "react-router-dom"
import { BarChart3, PiggyBank } from "lucide-react"
import { sidebarNav } from "@/config/navigation"
import { NavMain } from "@/components/layout/nav-main"
import { NavProjects } from "@/components/layout/nav-projects"
import { NavSecondary } from "@/components/layout/nav-secondary"
import { NavUser } from "@/components/layout/nav-user"
import { useAuth } from "@/features/auth/context/auth-context"
import { useRooms } from "@/features/rooms/hooks/use-room"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Wallet } from "lucide-react"

const icons = [PiggyBank, BarChart3]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth()
  const isAdmin = user?.role.key === "admin"
  const { rooms } = useRooms()

  const dynamicRooms = rooms.slice(0, 8).map((r, i) => {
    const Icon = icons[i % icons.length]
    return {
      name: r.name,
      url: `/rooms/${r._id}`,
      icon: <Icon className="size-4" />,
    }
  })

  const mainNav = isAdmin
    ? [...sidebarNav.main, ...sidebarNav.adminMain]
    : sidebarNav.main

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to="/" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Wallet className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">Spending Calc</span>
                <span className="truncate text-xs">Personal finance</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={mainNav} />
        <NavProjects projects={dynamicRooms} />
        <NavSecondary items={sidebarNav.secondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        {user ? (
          <NavUser
            user={{
              name: user.name,
              email: user.email,
              avatar: user.image ?? "",
            }}
          />
        ) : null}
      </SidebarFooter>
    </Sidebar>
  )
}
