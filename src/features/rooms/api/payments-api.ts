import { axiosInstance } from "@/lib/axios-instance"
import type { Payment, CreatePaymentInput } from "@/features/rooms/types"

export const paymentsApi = {
  list: async (roomId: string, billId: string) => {
    const { data } = await axiosInstance.get<Payment[]>(
      `/rooms/${roomId}/bills/${billId}/payments`
    )
    return data
  },

  create: async (roomId: string, billId: string, body: CreatePaymentInput) => {
    const { data } = await axiosInstance.post<Payment>(
      `/rooms/${roomId}/bills/${billId}/payments`,
      body
    )
    return data
  },
}
