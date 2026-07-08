import { apiClient } from "@/lib/api-client"
import type { Payment, CreatePaymentInput } from "@/features/rooms/types"

export const paymentsApi = {
  list: (roomId: string, billId: string) =>
    apiClient.get<Payment[]>(`/rooms/${roomId}/bills/${billId}/payments`, { auth: true }),

  create: (roomId: string, billId: string, body: CreatePaymentInput) =>
    apiClient.post<Payment>(`/rooms/${roomId}/bills/${billId}/payments`, body, { auth: true }),
}
