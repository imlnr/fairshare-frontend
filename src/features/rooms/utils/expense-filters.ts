import type { Expense } from "@/features/rooms/types"

export type ExpenseSortBy = "date" | "price"
export type ExpenseSortOrder = "asc" | "desc"

export type ExpenseFilterState = {
  search: string
  sortBy: ExpenseSortBy
  sortOrder: ExpenseSortOrder
  paidByUserId: string
  splitWithUserIds: string[]
  minAmount: string
  maxAmount: string
}

export const DEFAULT_EXPENSE_FILTERS: ExpenseFilterState = {
  search: "",
  sortBy: "date",
  sortOrder: "desc",
  paidByUserId: "all",
  splitWithUserIds: [],
  minAmount: "",
  maxAmount: "",
}

export const EXPENSE_PAGE_SIZE = 10

export type ExpenseListQuery = {
  period?: string
  search?: string
  sortBy?: ExpenseSortBy
  sortOrder?: ExpenseSortOrder
  paidBy?: string
  /** Comma-separated user ids for axios query params. */
  splitWith?: string
  minAmount?: number
  maxAmount?: number
  page?: number
  pageSize?: number
}

export type PaginatedExpenses = {
  items: Expense[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export function expenseFiltersActive(filters: ExpenseFilterState) {
  return (
    filters.search.trim() !== "" ||
    filters.paidByUserId !== "all" ||
    filters.splitWithUserIds.length > 0 ||
    filters.minAmount.trim() !== "" ||
    filters.maxAmount.trim() !== "" ||
    filters.sortBy !== DEFAULT_EXPENSE_FILTERS.sortBy ||
    filters.sortOrder !== DEFAULT_EXPENSE_FILTERS.sortOrder
  )
}

export function toExpenseListQuery(
  filters: ExpenseFilterState,
  page: number,
  pageSize = EXPENSE_PAGE_SIZE
): ExpenseListQuery {
  const min = filters.minAmount.trim() === "" ? undefined : Number(filters.minAmount)
  const max = filters.maxAmount.trim() === "" ? undefined : Number(filters.maxAmount)

  return {
    search: filters.search.trim() || undefined,
    sortBy: filters.sortBy,
    sortOrder: filters.sortOrder,
    paidBy: filters.paidByUserId !== "all" ? filters.paidByUserId : undefined,
    splitWith:
      filters.splitWithUserIds.length > 0
        ? filters.splitWithUserIds.join(",")
        : undefined,
    minAmount: min !== undefined && Number.isFinite(min) ? min : undefined,
    maxAmount: max !== undefined && Number.isFinite(max) ? max : undefined,
    page,
    pageSize,
  }
}

export function getPaginationPages(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  if (current <= 3) {
    return [1, 2, 3, 4, "ellipsis", total]
  }

  if (current >= total - 2) {
    return [1, "ellipsis", total - 3, total - 2, total - 1, total]
  }

  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total]
}
