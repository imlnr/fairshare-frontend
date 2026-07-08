import { useState, useEffect, useCallback } from "react"
import { roomsApi } from "@/features/rooms/api/rooms-api"
import type { Room, RoomMember } from "@/features/rooms/types"

export function useRooms() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRooms = useCallback(async () => {
    try {
      setLoading(true)
      const data = await roomsApi.list()
      setRooms(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load rooms")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchRooms()
  }, [fetchRooms])

  return { rooms, loading, error, refetch: fetchRooms }
}

export function useRoom(roomId: string) {
  const [room, setRoom] = useState<Room | null>(null)
  const [members, setMembers] = useState<RoomMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRoom = useCallback(async () => {
    try {
      setLoading(true)
      const [roomData, membersData] = await Promise.all([
        roomsApi.get(roomId),
        roomsApi.listMembers(roomId),
      ])
      setRoom(roomData)
      setMembers(membersData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load room")
    } finally {
      setLoading(false)
    }
  }, [roomId])

  useEffect(() => {
    void fetchRoom()
  }, [fetchRoom])

  return { room, members, loading, error, refetch: fetchRoom }
}
