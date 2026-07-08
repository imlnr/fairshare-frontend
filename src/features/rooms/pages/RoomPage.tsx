import { useRbac } from "@/hooks/use-rbac"
import { RoomManagerDashboard } from "@/features/rooms/pages/RoomManagerDashboard"
import { MemberDashboard } from "@/features/rooms/pages/MemberDashboard"

export function RoomPage() {
  const { isAdmin, isRoomManager } = useRbac()

  return isAdmin || isRoomManager ? <RoomManagerDashboard /> : <MemberDashboard />
}
