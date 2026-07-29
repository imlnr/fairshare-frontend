import { axiosInstance } from "@/lib/axios-instance"
import type { Expense, CreateExpenseInput } from "@/features/rooms/types"
import type { ExpenseListQuery, PaginatedExpenses } from "@/features/rooms/utils/expense-filters"

export const expensesApi = {
  list: async (roomId: string, query: ExpenseListQuery = {}) => {
    const { data } = await axiosInstance.get<PaginatedExpenses>(`/rooms/${roomId}/expenses`, {
      params: query,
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
