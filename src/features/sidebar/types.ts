export type SidebarAccessLevel = "none" | "view" | "read" | "write"
export type SidebarSection = "main" | "admin" | "secondary"

export type SidebarRoleAccess = {
  admin: SidebarAccessLevel
  room_manager: SidebarAccessLevel
  member: SidebarAccessLevel
  viewer: SidebarAccessLevel
}

export type SidebarMenuItem = {
  id: string
  key: string
  title: string
  path: string
  iconName: string
  section: SidebarSection
  parentKey: string | null
  sortOrder: number
  isActive: boolean
  isSystem: boolean
  requiredPermission: string | null
  roleAccess: SidebarRoleAccess
  access?: SidebarAccessLevel
  items?: SidebarMenuItem[]
  createdAt?: string
  updatedAt?: string
}

export type SidebarMenuResponse = {
  main: SidebarMenuItem[]
  admin: SidebarMenuItem[]
  secondary: SidebarMenuItem[]
}

export type CreateSidebarItemPayload = {
  key: string
  title: string
  path: string
  iconName: string
  section?: SidebarSection
  parentKey?: string | null
  sortOrder?: number
  isActive?: boolean
  requiredPermission?: string | null
  roleAccess?: Partial<SidebarRoleAccess>
}

export type UpdateSidebarItemPayload = Partial<Omit<CreateSidebarItemPayload, "key">>
