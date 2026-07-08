import { apiClient } from "@/lib/api-client"
import type { Expense, CreateExpenseInput } from "@/features/rooms/types"

export const expensesApi = {
  list: (roomId: string, period?: string) =>
    apiClient.get<Expense[]>(
      `/rooms/${roomId}/expenses`,
      { auth: true, params: period ? { period } : undefined }
    ),

  create: (roomId: string, body: CreateExpenseInput) =>
    apiClient.post<Expense>(`/rooms/${roomId}/expenses`, body, { auth: true }),

  update: (roomId: string, expId: string, body: Partial<CreateExpenseInput>) =>
    apiClient.patch<Expense>(`/rooms/${roomId}/expenses/${expId}`, body, { auth: true }),

  delete: (roomId: string, expId: string) =>
    apiClient.delete<{ message: string }>(`/rooms/${roomId}/expenses/${expId}`, { auth: true }),
}
