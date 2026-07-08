import { axiosInstance } from "@/lib/axios-instance"
import type { Expense, CreateExpenseInput } from "@/features/rooms/types"

export const expensesApi = {
  list: async (roomId: string, period?: string) => {
    const { data } = await axiosInstance.get<Expense[]>(`/rooms/${roomId}/expenses`, {
      params: period ? { period } : undefined,
    })
    return data
  },

  create: async (roomId: string, body: CreateExpenseInput) => {
    const { data } = await axiosInstance.post<Expense>(`/rooms/${roomId}/expenses`, body)
    return data
  },

  update: async (roomId: string, expId: string, body: Partial<CreateExpenseInput>) => {
    const { data } = await axiosInstance.patch<Expense>(
      `/rooms/${roomId}/expenses/${expId}`,
      body
    )
    return data
  },

  delete: async (roomId: string, expId: string) => {
    const { data } = await axiosInstance.delete<{ message: string }>(
      `/rooms/${roomId}/expenses/${expId}`
    )
    return data
  },
}
