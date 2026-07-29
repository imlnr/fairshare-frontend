import { Link, Outlet, useLocation } from "react-router-dom"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { ModeToggle } from "@/components/mode-toggle"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { siteConfig } from "@/config/site"

function getPageTitle(pathname: string) {
  if (pathname === "/dashboard") return "Dashboard"
  if (pathname.includes("/expenses")) return "Expenses"
  if (pathname.includes("/bills")) return "Bill Summary"
  if (pathname.includes("/members")) return "Members"
  if (pathname === "/admin/sidebar") return "Sidebar"
  if (pathname === "/admin/roles") return "Roles & Permissions"
  if (pathname === "/admin/join-requests") return "Join Requests"
  if (pathname === "/admin/rooms") return "Rooms"
  const segment = pathname.split("/").filter(Boolean)[0]
  return segment ? segment.charAt(0).toUpperCase() + segment.slice(1) : "Dashboard"
}

export function AppLayout() {
  const { pathname } = useLocation()
  const pageTitle = getPageTitle(pathname)

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-vertical:h-4 data-vertical:self-auto"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink render={<Link to="/dashboard" />}>
                  {siteConfig.appName}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>{pageTitle}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto">
            <ModeToggle />
          </div>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-6 overflow-x-hidden p-4 md:p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
