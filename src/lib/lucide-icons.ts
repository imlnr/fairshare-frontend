import {
  Building2,
  Circle,
  DoorOpen,
  Home,
  KeyRound,
  PanelLeft,
  Settings,
  Shield,
  UserPlus,
  type LucideIcon,
} from "lucide-react"

/** Allowlisted Lucide icons usable in sidebar config (name → component). */
export const LUCIDE_ICON_MAP: Record<string, LucideIcon> = {
  Home,
  DoorOpen,
  Settings,
  Shield,
  Building2,
  UserPlus,
  PanelLeft,
  KeyRound,
  Circle,
}

export const LUCIDE_ICON_NAMES = Object.keys(LUCIDE_ICON_MAP).sort()

export function getLucideIcon(name?: string | null): LucideIcon {
  if (!name) return Circle
  return LUCIDE_ICON_MAP[name] ?? Circle
}
