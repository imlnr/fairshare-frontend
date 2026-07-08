import { useAuth } from "@/features/auth/context/auth-context"
import { RoomManagerDashboard } from "@/features/rooms/pages/RoomManagerDashboard"
import { MemberDashboard } from "@/features/rooms/pages/MemberDashboard"

export function RoomPage() {
  const { user } = useAuth()
  const isManager =
    user?.role.key === "admin" || user?.role.key === "room_manager"

  return isManager ? <RoomManagerDashboard /> : <MemberDashboard />
}
