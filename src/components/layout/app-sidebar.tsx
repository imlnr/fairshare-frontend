import { Link } from "react-router-dom"
import { DoorOpen, PiggyBank, BarChart3, Wallet } from "lucide-react"
import { NavMain } from "@/components/layout/nav-main"
import { NavRooms } from "@/components/layout/nav-rooms"
import { NavSecondary } from "@/components/layout/nav-secondary"
import { NavUser } from "@/components/layout/nav-user"
import { useAuth } from "@/features/auth/context/auth-context"
import { useRbac } from "@/hooks/use-rbac"
import { useRooms } from "@/features/rooms/hooks/use-room"
import { useSidebarMenu } from "@/features/sidebar/hooks/use-sidebar-menu"
import { siteConfig } from "@/config/site"
import { sidebarItemsToNav } from "@/lib/nav-utils"
import { Skeleton } from "@/components/ui/skeleton"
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

const roomIcons = [PiggyBank, BarChart3]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth()
  const rbac = useRbac()
  const { rooms, loading: roomsLoading } = useRooms()
  const { data: menu, loading: menuLoading } = useSidebarMenu()

  const roomNavItems = rooms
    .filter((r) => r.isActive)
    .slice(0, 8)
    .map((r, i) => ({
      id: r._id,
      name: r.name,
      icon: roomIcons[i % roomIcons.length],
      canManage:
        rbac.isAdmin ||
        r.managerId === user?.id ||
        (rbac.isRoomManager && r.createdBy === user?.id),
    }))

  const showRoomsSection =
    rbac.canReadExpenses || rbac.isRoomManager || rbac.isMember || rbac.canManageRooms

  const mainNav = sidebarItemsToNav([...(menu?.main ?? []), ...(menu?.admin ?? [])])
  const secondaryNav = sidebarItemsToNav(menu?.secondary ?? [])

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
        {menuLoading ? (
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              {Array.from({ length: 4 }).map((_, i) => (
                <SidebarMenuItem key={i}>
                  <div className="flex h-8 items-center gap-2 px-2">
                    <Skeleton className="size-4 shrink-0 rounded" />
                    <Skeleton className="h-3.5 flex-1 rounded" />
                  </div>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ) : (
          <NavMain items={mainNav} />
        )}

        {showRoomsSection ? (
          roomsLoading ? (
            <SidebarGroup className="group-data-[collapsible=icon]:hidden">
              <SidebarGroupLabel>Rooms</SidebarGroupLabel>
              <SidebarMenu>
                {Array.from({ length: 3 }).map((_, i) => (
                  <SidebarMenuItem key={i}>
                    <div className="flex h-8 items-center gap-2 px-2">
                      <Skeleton className="size-4 shrink-0 rounded" />
                      <Skeleton className="h-3.5 flex-1 rounded" />
                    </div>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ) : roomNavItems.length > 0 ? (
            <NavRooms rooms={roomNavItems} showBills={rbac.canReadBills} />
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
