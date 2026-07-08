import { apiClient } from "@/lib/api-client"
import type { Bill } from "@/features/rooms/types"

export const billsApi = {
  list: (roomId: string) =>
    apiClient.get<Bill[]>(`/rooms/${roomId}/bills`, { auth: true }),

  generate: (roomId: string, period: string) =>
    apiClient.post<Bill>(`/rooms/${roomId}/bills/generate`, { period }, { auth: true }),

  get: (roomId: string, billId: string) =>
    apiClient.get<Bill>(`/rooms/${roomId}/bills/${billId}`, { auth: true }),

  reopen: (roomId: string, billId: string) =>
    apiClient.post<Bill>(`/rooms/${roomId}/bills/${billId}/reopen`, {}, { auth: true }),
}
