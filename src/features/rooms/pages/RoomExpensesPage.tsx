import { useState } from "react"
import { useOutletContext, useParams } from "react-router-dom"
import { Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/features/auth/context/auth-context"
import { useRbac } from "@/hooks/use-rbac"
import { useParticipants } from "@/features/rooms/hooks/use-room-lists"
import { useExpenses } from "@/features/rooms/hooks/use-expenses"
import { ExpenseTable } from "@/features/rooms/components/ExpenseTable"
import { ExpenseForm } from "@/features/rooms/components/ExpenseForm"
import { Button } from "@/components/ui/button"
import type { RoomOutletContext } from "@/features/rooms/pages/RoomLayout"
import type { Expense } from "@/features/rooms/types"

export function RoomExpensesPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const { isManagerView } = useOutletContext<RoomOutletContext>()
  const { user } = useAuth()
  const toast = useToast()
  const { canCreateExpenses } = useRbac()
  const { participants, loading: participantsLoading } = useParticipants(roomId!)
  const { expenses, loading, createExpense, updateExpense, deleteExpense } = useExpenses(roomId!)

  const [expFormOpen, setExpFormOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const canAdd = isManagerView || canCreateExpenses

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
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

      <ExpenseTable
        expenses={expenses}
        participants={participants}
        loading={loading || participantsLoading}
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
