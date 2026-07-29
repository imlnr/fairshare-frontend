export type NavItem = {
  title: string
  url: string
  iconName?: string
  isActive?: boolean
  permission?: string
  anyPermission?: string[]
  items?: NavItem[]
}
