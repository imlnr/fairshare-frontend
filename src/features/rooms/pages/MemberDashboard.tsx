import { useParams } from "react-router-dom"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { useAuth } from "@/features/auth/context/auth-context"
import { useRoom } from "@/features/rooms/hooks/use-room"
import { useExpenses } from "@/features/rooms/hooks/use-expenses"
import { useBills } from "@/features/rooms/hooks/use-bills"
import { MemberBillCard } from "@/features/rooms/components/MemberBillCard"
import { ExpenseTable } from "@/features/rooms/components/ExpenseTable"

export function MemberDashboard() {
  const { roomId } = useParams<{ roomId: string }>()
  const { user } = useAuth()
  const { room, loading: roomLoading } = useRoom(roomId!)
  const { expenses, loading: expLoading } = useExpenses(roomId!)
  const { bills, loading: billsLoading } = useBills(roomId!)
  const [activeBillId, setActiveBillId] = useState("")

  const activeBill = bills.find((b) => b._id === activeBillId) ?? bills[0] ?? null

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

      {/* Bill section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Your Bill</h2>
          {bills.length > 1 && (
            <Select
              value={activeBillId || bills[0]?._id}
              onValueChange={(v) => { if (v) setActiveBillId(v) }}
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
          />
        ) : (
          <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            No bills have been generated yet.
          </div>
        )}
      </section>

      {/* Expenses section */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium">Room Expenses</h2>
        <ExpenseTable expenses={expenses} loading={expLoading} />
      </section>
    </div>
  )
}
