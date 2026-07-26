import { Navigate, useOutletContext, useParams } from "react-router-dom"
import { useMembers } from "@/features/rooms/hooks/use-room-lists"
import { roomsApi } from "@/features/rooms/api/rooms-api"
import { MemberManagement } from "@/features/rooms/components/MemberManagement"
import { Skeleton } from "@/components/ui/skeleton"
import type { RoomOutletContext } from "@/features/rooms/pages/RoomLayout"

export function RoomMembersPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const { isManagerView } = useOutletContext<RoomOutletContext>()
  const { members, loading, refetch } = useMembers(roomId!, isManagerView)

  if (!isManagerView) {
    return <Navigate to={`/rooms/${roomId}/expenses`} replace />
  }

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  return (
    <MemberManagement
      members={members}
      onAdd={async (input) => {
        const result = await roomsApi.addMember(roomId!, input)
        await refetch()
        return result
      }}
      onToggleStatus={async (memberId, isActive) => {
        await roomsApi.updateMemberStatus(roomId!, memberId, isActive)
        await refetch()
      }}
    />
  )
}
