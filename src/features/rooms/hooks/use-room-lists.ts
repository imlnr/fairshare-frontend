import { useState, useEffect, useCallback } from "react"
import { roomsApi } from "@/features/rooms/api/rooms-api"
import type { ExpenseParticipant, RoomMember } from "@/features/rooms/types"

export function useParticipants(roomId: string, enabled = true) {
  const [participants, setParticipants] = useState<ExpenseParticipant[]>([])
  const [loading, setLoading] = useState(enabled)

  const refetch = useCallback(async () => {
    if (!enabled) return
    try {
      setLoading(true)
      setParticipants(await roomsApi.listParticipants(roomId))
    } finally {
      setLoading(false)
    }
  }, [roomId, enabled])

  useEffect(() => {
    if (!enabled) {
      setParticipants([])
      setLoading(false)
      return
    }
    void refetch()
  }, [refetch, enabled])

  return { participants, loading, refetch }
}

export function useMembers(roomId: string, enabled = true) {
  const [members, setMembers] = useState<RoomMember[]>([])
  const [loading, setLoading] = useState(enabled)

  const refetch = useCallback(async () => {
    if (!enabled) return
    try {
      setLoading(true)
      setMembers(await roomsApi.listMembers(roomId))
    } finally {
      setLoading(false)
    }
  }, [roomId, enabled])

  useEffect(() => {
    if (!enabled) {
      setMembers([])
      setLoading(false)
      return
    }
    void refetch()
  }, [refetch, enabled])

  return { members, loading, refetch }
}
