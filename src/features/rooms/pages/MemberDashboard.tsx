import { useState } from "react"
import { useParams } from "react-router-dom"
import { Plus } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth/context/auth-context"
import { useRbac } from "@/hooks/use-rbac"
import { useRoom } from "@/features/rooms/hooks/use-room"
import { useExpenses } from "@/features/rooms/hooks/use-expenses"
import { useBills } from "@/features/rooms/hooks/use-bills"
import { MemberBillCard } from "@/features/rooms/components/MemberBillCard"
import { ExpenseTable } from "@/features/rooms/components/ExpenseTable"
import { ExpenseForm } from "@/features/rooms/components/ExpenseForm"

export function MemberDashboard() {
  const { roomId } = useParams<{ roomId: string }>()
  const { user } = useAuth()
  const { canCreateExpenses } = useRbac()
  const { room, participants, loading: roomLoading } = useRoom(roomId!)
  const { expenses, loading: expLoading, createExpense } = useExpenses(roomId!)
  const { bills, loading: billsLoading } = useBills(roomId!)
  const [activeBillId, setActiveBillId] = useState("")
  const [expFormOpen, setExpFormOpen] = useState(false)

  const activeBill = bills.find((b) => b._id === activeBillId) ?? bills[0] ?? null
  const billSelectItems = Object.fromEntries(bills.map((b) => [b._id, b.period]))

  if (roomLoading) {
    return (
      <div className="space-y-2 p-6">
        <div className="h-6 w-48 animate-pulse rounded bg-muted" />
        <div className="h-4 w-72 animate-pulse rounded bg-muted" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{room?.name ?? "Room"}</h1>
        {room?.description && (
          <p className="text-sm text-muted-foreground">{room.description}</p>
        )}
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Your Bill</h2>
          {bills.length > 1 && (
            <Select
              items={billSelectItems}
              value={activeBillId || bills[0]?._id}
              onValueChange={(v) => {
                if (v) setActiveBillId(v)
              }}
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent>
                {bills.map((b) => (
                  <SelectItem key={b._id} value={b._id}>
                    {b.period}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {billsLoading ? (
          <div className="h-40 animate-pulse rounded-lg bg-muted" />
        ) : activeBill ? (
          <MemberBillCard
            bill={activeBill}
            userId={user?.id ?? ""}
            expenses={expenses}
            participants={participants}
          />
        ) : (
          <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            No bills have been generated yet.
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Room Expenses</h2>
          {canCreateExpenses ? (
            <Button size="sm" onClick={() => setExpFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Expense
            </Button>
          ) : null}
        </div>
        <ExpenseTable expenses={expenses} participants={participants} loading={expLoading} />
      </section>

      {canCreateExpenses ? (
        <ExpenseForm
          open={expFormOpen}
          onOpenChange={setExpFormOpen}
          participants={participants}
          currentUserId={user?.id}
          onSubmit={async (data) => {
            await createExpense(data)
          }}
        />
      ) : null}
    </div>
  )
}
