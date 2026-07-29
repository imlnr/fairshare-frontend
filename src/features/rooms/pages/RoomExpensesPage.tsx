import { useEffect, useMemo, useState } from "react"
import { useOutletContext, useParams } from "react-router-dom"
import { Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/features/auth/context/auth-context"
import { useRbac } from "@/hooks/use-rbac"
import { useParticipants } from "@/features/rooms/hooks/use-room-lists"
import { useExpenses } from "@/features/rooms/hooks/use-expenses"
import { ExpenseTable } from "@/features/rooms/components/ExpenseTable"
import { ExpenseForm } from "@/features/rooms/components/ExpenseForm"
import { ExpenseFiltersBar } from "@/features/rooms/components/ExpenseFiltersBar"
import { ExpensePagination } from "@/features/rooms/components/ExpensePagination"
import { Button } from "@/components/ui/button"
import type { RoomOutletContext } from "@/features/rooms/pages/RoomLayout"
import type { Expense } from "@/features/rooms/types"
import {
  DEFAULT_EXPENSE_FILTERS,
  EXPENSE_PAGE_SIZE,
  expenseFiltersActive,
  toExpenseListQuery,
  type ExpenseFilterState,
} from "@/features/rooms/utils/expense-filters"

export function RoomExpensesPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const { isManagerView } = useOutletContext<RoomOutletContext>()
  const { user } = useAuth()
  const toast = useToast()
  const { canCreateExpenses } = useRbac()
  const { participants, loading: participantsLoading } = useParticipants(roomId!)

  const [expFormOpen, setExpFormOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [filters, setFilters] = useState<ExpenseFilterState>(DEFAULT_EXPENSE_FILTERS)
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [page, setPage] = useState(1)
  const canAdd = isManagerView || canCreateExpenses

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search.trim())
    }, 300)
    return () => window.clearTimeout(timer)
  }, [filters.search])

  useEffect(() => {
    setPage(1)
  }, [
    debouncedSearch,
    filters.sortBy,
    filters.sortOrder,
    filters.paidByUserId,
    filters.splitWithUserIds.join(","),
    filters.minAmount,
    filters.maxAmount,
  ])

  const listQuery = useMemo(
    () =>
      toExpenseListQuery(
        { ...filters, search: debouncedSearch },
        page,
        EXPENSE_PAGE_SIZE
      ),
    [filters, debouncedSearch, page]
  )

  const {
    expenses,
    total,
    totalPages,
    page: serverPage,
    loading,
    createExpense,
    updateExpense,
    deleteExpense,
  } = useExpenses(roomId!, listQuery)

  useEffect(() => {
    if (serverPage !== page && totalPages > 0) {
      setPage(serverPage)
    }
  }, [serverPage, page, totalPages])

  const emptyMessage =
    total === 0 &&
    expenseFiltersActive({ ...filters, search: debouncedSearch })
      ? "No expenses match your search or filters."
      : "No expenses yet."

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          {isManagerView ? "All Expenses" : "Room Expenses"}
        </h2>
        {canAdd ? (
          <Button
            size="sm"
            onClick={() => {
              setEditingExpense(null)
              setExpFormOpen(true)
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Expense
          </Button>
        ) : null}
      </div>

      <ExpenseFiltersBar
        filters={filters}
        onChange={setFilters}
        participants={participants}
      />

      <ExpenseTable
        expenses={expenses}
        participants={participants}
        loading={loading || participantsLoading}
        emptyMessage={emptyMessage}
        currentUserId={user?.id}
        isManager={isManagerView}
        onEdit={(exp) => {
          setEditingExpense(exp)
          setExpFormOpen(true)
        }}
        onDelete={async (id) => {
          try {
            await deleteExpense(id)
            toast.success("Expense deleted")
          } catch (err) {
            toast.fromError(err, "Failed to delete")
          }
        }}
      />

      {!participantsLoading ? (
        <ExpensePagination
          page={serverPage}
          totalPages={totalPages}
          total={total}
          pageSize={EXPENSE_PAGE_SIZE}
          onPageChange={setPage}
        />
      ) : null}

      {canAdd || editingExpense ? (
        <ExpenseForm
          open={expFormOpen}
          onOpenChange={(open) => {
            setExpFormOpen(open)
            if (!open) setEditingExpense(null)
          }}
          participants={participants}
          currentUserId={user?.id}
          expense={editingExpense}
          onSubmit={async (data) => {
            if (editingExpense) {
              await updateExpense(editingExpense._id, data)
            } else {
              await createExpense(data)
            }
          }}
        />
      ) : null}
    </div>
  )
}
