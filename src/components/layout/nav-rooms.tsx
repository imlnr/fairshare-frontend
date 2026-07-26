import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { ChevronRightIcon, Receipt, FileText, Users, type LucideIcon } from "lucide-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

export type RoomNavItem = {
  id: string
  name: string
  icon: LucideIcon
  /** Show Members sub-link for this room only */
  canManage: boolean
}

type SubPage = {
  title: string
  path: string
}

type Props = {
  rooms: RoomNavItem[]
  showBills: boolean
}

export function NavRooms({ rooms, showBills }: Props) {
  const { pathname } = useLocation()

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>Rooms</SidebarGroupLabel>
      <SidebarMenu>
        {rooms.map((room) => {
          const base = `/rooms/${room.id}`
          const isInRoom = pathname.startsWith(base)
          const Icon = room.icon

          const subPages: SubPage[] = [
            { title: "Expenses", path: `${base}/expenses` },
            ...(showBills ? [{ title: "Bill Summary", path: `${base}/bills` }] : []),
            ...(room.canManage ? [{ title: "Members", path: `${base}/members` }] : []),
          ]

          return (
            <RoomCollapsible
              key={room.id}
              name={room.name}
              base={base}
              isInRoom={isInRoom}
              pathname={pathname}
              Icon={Icon}
              subPages={subPages}
            />
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}

function RoomCollapsible({
  name,
  base,
  isInRoom,
  pathname,
  Icon,
  subPages,
}: {
  name: string
  base: string
  isInRoom: boolean
  pathname: string
  Icon: LucideIcon
  subPages: SubPage[]
}) {
  const [open, setOpen] = useState(isInRoom)

  useEffect(() => {
    if (isInRoom) setOpen(true)
  }, [isInRoom])

  return (
    <Collapsible open={open} onOpenChange={setOpen} render={<SidebarMenuItem />}>
      <SidebarMenuButton
        tooltip={name}
        isActive={isInRoom}
        render={<Link to={`${base}/expenses`} />}
      >
        <Icon className="size-4" />
        <span>{name}</span>
      </SidebarMenuButton>
      <CollapsibleTrigger render={<SidebarMenuAction className="aria-expanded:rotate-90" />}>
        <ChevronRightIcon />
        <span className="sr-only">Toggle {name} pages</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {subPages.map((page) => {
            const isActive =
              pathname === page.path ||
              (page.path.endsWith("/bills") && pathname.startsWith(`${base}/bills`))

            return (
              <SidebarMenuSubItem key={page.path}>
                <SidebarMenuSubButton isActive={isActive} render={<Link to={page.path} />}>
                  {page.title === "Expenses" ? (
                    <Receipt className="size-4" />
                  ) : page.title === "Bill Summary" ? (
                    <FileText className="size-4" />
                  ) : (
                    <Users className="size-4" />
                  )}
                  <span>{page.title}</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            )
          })}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )
}
