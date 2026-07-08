import { apiClient } from "@/lib/api-client"
import type { Room } from "@/features/rooms/types"

export const roomsApi = {
  list: () => apiClient.get<Room[]>("/rooms", { auth: true }),

  create: (body: { name: string; description?: string; image?: string }) =>
    apiClient.post<Room>("/rooms", body, { auth: true }),

  get: (roomId: string) => apiClient.get<Room>(`/rooms/${roomId}`, { auth: true }),

  update: (roomId: string, body: Partial<{ name: string; description: string; image: string; isActive: boolean }>) =>
    apiClient.patch<Room>(`/rooms/${roomId}`, body, { auth: true }),

  delete: (roomId: string) => apiClient.delete<{ message: string }>(`/rooms/${roomId}`, { auth: true }),

  assignManager: (roomId: string, managerId: string) =>
    apiClient.post<Room>(`/rooms/${roomId}/assign-manager`, { managerId }, { auth: true }),

  listMembers: (roomId: string) =>
    apiClient.get<import("@/features/rooms/types").RoomMember[]>(`/rooms/${roomId}/members`, { auth: true }),

  addMember: (roomId: string, userId: string) =>
    apiClient.post<import("@/features/rooms/types").RoomMember>(`/rooms/${roomId}/members`, { userId }, { auth: true }),

  deactivateMember: (roomId: string, memberId: string) =>
    apiClient.patch<import("@/features/rooms/types").RoomMember>(
      `/rooms/${roomId}/members/${memberId}`,
      {},
      { auth: true }
    ),
}
