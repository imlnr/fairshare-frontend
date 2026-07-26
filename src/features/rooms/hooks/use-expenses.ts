import { useState, useEffect, useCallback } from "react"
import { expensesApi } from "@/features/rooms/api/expenses-api"
import type { Expense, CreateExpenseInput } from "@/features/rooms/types"

type UseExpensesOptions = {
  enabled?: boolean
}

export function useExpenses(roomId: string, period?: string, options: UseExpensesOptions = {}) {
  const { enabled = true } = options
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)

  const fetchExpenses = useCallback(async () => {
    if (!enabled) return
    try {
      setLoading(true)
      setExpenses(await expensesApi.list(roomId, period))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load expenses")
    } finally {
      setLoading(false)
    }
  }, [roomId, period, enabled])

  useEffect(() => {
    if (!enabled) {
      setExpenses([])
      setLoading(false)
      return
    }
    void fetchExpenses()
  }, [fetchExpenses, enabled])

  const createExpense = useCallback(
    async (input: CreateExpenseInput) => {
      const expense = await expensesApi.create(roomId, input)
      await fetchExpenses()
      return expense
    },
    [roomId, fetchExpenses]
  )

  const updateExpense = useCallback(
    async (expId: string, input: Partial<CreateExpenseInput>) => {
      const expense = await expensesApi.update(roomId, expId, input)
      await fetchExpenses()
      return expense
    },
    [roomId, fetchExpenses]
  )

  const deleteExpense = useCallback(
    async (expId: string) => {
      await expensesApi.delete(roomId, expId)
      await fetchExpenses()
    },
    [roomId, fetchExpenses]
  )

  return {
    expenses,
    loading,
    error,
    createExpense,
    updateExpense,
    deleteExpense,
    refetch: fetchExpenses,
  }
}
