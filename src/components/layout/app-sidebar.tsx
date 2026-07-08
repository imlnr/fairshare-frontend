import { Link } from "react-router-dom"
import { BarChart3, DoorOpen, PiggyBank, Wallet } from "lucide-react"
import { sidebarNav } from "@/config/navigation"
import { NavMain } from "@/components/layout/nav-main"
import { NavProjects } from "@/components/layout/nav-projects"
import { NavSecondary } from "@/components/layout/nav-secondary"
import { NavUser } from "@/components/layout/nav-user"
import { useAuth } from "@/features/auth/context/auth-context"
import { useRbac } from "@/hooks/use-rbac"
import { useRooms } from "@/features/rooms/hooks/use-room"
import { siteConfig } from "@/config/site"
import { filterNavItems } from "@/lib/nav-utils"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const icons = [PiggyBank, BarChart3]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth()
  const rbac = useRbac()
  const { rooms } = useRooms()

  const dynamicRooms = rooms
    .filter((r) => r.isActive)
    .slice(0, 8)
    .map((r, i) => {
    const Icon = icons[i % icons.length]
    return {
      name: r.name,
      url: `/rooms/${r._id}`,
      icon: <Icon className="size-4" />,
    }
  })

  const showRoomsSection =
    rbac.canReadExpenses || rbac.isRoomManager || rbac.isMember || rbac.canManageRooms

  const mainNav = filterNavItems([...sidebarNav.main, ...sidebarNav.adminMain], rbac)
  const secondaryNav = filterNavItems(sidebarNav.secondary, rbac)

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to="/dashboard" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Wallet className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{siteConfig.appName}</span>
                <span className="truncate text-xs">{siteConfig.appTagline}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={mainNav} />
        {showRoomsSection ? (
          dynamicRooms.length > 0 ? (
            <NavProjects
              projects={dynamicRooms}
              showRoomActions={rbac.canManageRooms || rbac.isAdmin}
            />
          ) : rbac.canManageRooms ? (
            <SidebarGroup className="group-data-[collapsible=icon]:hidden">
              <SidebarGroupLabel>Rooms</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton render={<Link to="/rooms" />}>
                    <DoorOpen className="size-4" />
                    <span>Create your first room</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          ) : null
        ) : null}
        <NavSecondary items={secondaryNav} className="mt-auto" />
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
