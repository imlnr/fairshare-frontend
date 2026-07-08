import { axiosInstance } from "@/lib/axios-instance"
import type { Room } from "@/features/rooms/types"

export const roomsApi = {
  list: async () => {
    const { data } = await axiosInstance.get<Room[]>("/rooms")
    return data
  },

  create: async (body: { name: string; description?: string; image?: string }) => {
    const { data } = await axiosInstance.post<Room>("/rooms", body)
    return data
  },

  get: async (roomId: string) => {
    const { data } = await axiosInstance.get<Room>(`/rooms/${roomId}`)
    return data
  },

  update: async (
    roomId: string,
    body: Partial<{ name: string; description: string; image: string; isActive: boolean }>
  ) => {
    const { data } = await axiosInstance.patch<Room>(`/rooms/${roomId}`, body)
    return data
  },

  delete: async (roomId: string) => {
    const { data } = await axiosInstance.delete<{ message: string }>(`/rooms/${roomId}`)
    return data
  },

  assignManager: async (roomId: string, managerId: string) => {
    const { data } = await axiosInstance.post<Room>(`/rooms/${roomId}/assign-manager`, {
      managerId,
    })
    return data
  },

  listMembers: async (roomId: string) => {
    const { data } = await axiosInstance.get<import("@/features/rooms/types").RoomMember[]>(
      `/rooms/${roomId}/members`
    )
    return data
  },

  listParticipants: async (roomId: string) => {
    const { data } = await axiosInstance.get<
      import("@/features/rooms/types").ExpenseParticipant[]
    >(`/rooms/${roomId}/participants`)
    return data
  },

  addMember: async (
    roomId: string,
    body: { email: string; name: string } | { userId: string }
  ) => {
    const { data } = await axiosInstance.post<import("@/features/rooms/types").AddMemberResult>(
      `/rooms/${roomId}/members`,
      body
    )
    return data
  },

  updateMemberStatus: async (roomId: string, memberId: string, isActive: boolean) => {
    const { data } = await axiosInstance.patch<import("@/features/rooms/types").RoomMember>(
      `/rooms/${roomId}/members/${memberId}`,
      { isActive }
    )
    return data
  },
}
