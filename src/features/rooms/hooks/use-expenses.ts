import { useState, useEffect, useCallback, useRef } from "react"
import { expensesApi } from "@/features/rooms/api/expenses-api"
import type { CreateExpenseInput } from "@/features/rooms/types"
import type { ExpenseListQuery, PaginatedExpenses } from "@/features/rooms/utils/expense-filters"

type UseExpensesOptions = {
  enabled?: boolean
}

const EMPTY_PAGE: PaginatedExpenses = {
  items: [],
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 1,
}

export function useExpenses(
  roomId: string,
  query: ExpenseListQuery = {},
  options: UseExpensesOptions = {}
) {
  const { enabled = true } = options
  const [result, setResult] = useState<PaginatedExpenses>(EMPTY_PAGE)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)

  const queryKey = JSON.stringify(query)

  const fetchExpenses = useCallback(
    async (activeQuery: ExpenseListQuery) => {
      if (!enabled) return
      const id = ++requestId.current
      try {
        setLoading(true)
        const data = await expensesApi.list(roomId, activeQuery)
        if (id === requestId.current) {
          setResult(data)
          setError(null)
        }
      } catch (err) {
        if (id === requestId.current) {
          setError(err instanceof Error ? err.message : "Failed to load expenses")
        }
      } finally {
        if (id === requestId.current) {
          setLoading(false)
        }
      }
    },
    [roomId, enabled]
  )

  useEffect(() => {
    if (!enabled) {
      setResult(EMPTY_PAGE)
      setLoading(false)
      return
    }

    void fetchExpenses(JSON.parse(queryKey) as ExpenseListQuery)
  }, [fetchExpenses, enabled, queryKey])

  const refetch = useCallback(async () => {
    await fetchExpenses(JSON.parse(queryKey) as ExpenseListQuery)
  }, [fetchExpenses, queryKey])

  const createExpense = useCallback(
    async (input: CreateExpenseInput) => {
      const expense = await expensesApi.create(roomId, input)
      await refetch()
      return expense
    },
    [roomId, refetch]
  )

  const updateExpense = useCallback(
    async (expId: string, input: Partial<CreateExpenseInput>) => {
      const expense = await expensesApi.update(roomId, expId, input)
      await refetch()
      return expense
    },
    [roomId, refetch]
  )

  const deleteExpense = useCallback(
    async (expId: string) => {
      await expensesApi.delete(roomId, expId)
      await refetch()
    },
    [roomId, refetch]
  )

  return {
    expenses: result.items,
    page: result.page,
    pageSize: result.pageSize,
    total: result.total,
    totalPages: result.totalPages,
    loading,
    error,
    createExpense,
    updateExpense,
    deleteExpense,
    refetch,
  }
}
