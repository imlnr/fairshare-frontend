import { axiosInstance } from "@/lib/axios-instance"
import type { Bill } from "@/features/rooms/types"

export const billsApi = {
  list: async (roomId: string) => {
    const { data } = await axiosInstance.get<Bill[]>(`/rooms/${roomId}/bills`)
    return data
  },

  generate: async (roomId: string, period: string) => {
    const { data } = await axiosInstance.post<Bill>(`/rooms/${roomId}/bills/generate`, { period })
    return data
  },

  get: async (roomId: string, billId: string) => {
    const { data } = await axiosInstance.get<Bill>(`/rooms/${roomId}/bills/${billId}`)
    return data
  },

  reopen: async (roomId: string, billId: string) => {
    const { data } = await axiosInstance.post<Bill>(
      `/rooms/${roomId}/bills/${billId}/reopen`,
      {}
    )
    return data
  },
}
