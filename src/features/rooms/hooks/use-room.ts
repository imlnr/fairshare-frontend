import { useState, useEffect, useCallback } from "react"
import { roomsApi } from "@/features/rooms/api/rooms-api"
import type { Room, RoomMember, ExpenseParticipant } from "@/features/rooms/types"

export { useRooms } from "@/features/rooms/context/rooms-context"

type UseRoomOptions = {
  loadMembers?: boolean
}

export function useRoom(roomId: string, options: UseRoomOptions = {}) {
  const { loadMembers = false } = options
  const [room, setRoom] = useState<Room | null>(null)
  const [members, setMembers] = useState<RoomMember[]>([])
  const [participants, setParticipants] = useState<ExpenseParticipant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRoom = useCallback(async () => {
    try {
      setLoading(true)
      const roomData = await roomsApi.get(roomId)
      const participantsData = await roomsApi.listParticipants(roomId)

      setRoom(roomData)
      setParticipants(participantsData)

      if (loadMembers) {
        const membersData = await roomsApi.listMembers(roomId)
        setMembers(membersData)
      } else {
        setMembers([])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load room")
    } finally {
      setLoading(false)
    }
  }, [roomId, loadMembers])

  useEffect(() => {
    void fetchRoom()
  }, [fetchRoom])

  return { room, members, participants, loading, error, refetch: fetchRoom }
}
