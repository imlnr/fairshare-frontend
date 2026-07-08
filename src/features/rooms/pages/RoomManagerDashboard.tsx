import { useState } from "react"
import { useParams } from "react-router-dom"
import { Plus, Unlock, FileText } from "lucide-react"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRoom } from "@/features/rooms/hooks/use-room"
import { useExpenses } from "@/features/rooms/hooks/use-expenses"
import { useBills, useBillPayments } from "@/features/rooms/hooks/use-bills"
import { ExpenseTable } from "@/features/rooms/components/ExpenseTable"
import { ExpenseForm } from "@/features/rooms/components/ExpenseForm"
import { BillSummaryTable } from "@/features/rooms/components/BillSummaryTable"
import { GenerateBillDialog } from "@/features/rooms/components/GenerateBillDialog"
import { ReopenBillDialog } from "@/features/rooms/components/ReopenBillDialog"
import { PaymentDialog } from "@/features/rooms/components/PaymentDialog"
import { MemberManagement } from "@/features/rooms/components/MemberManagement"
import { roomsApi } from "@/features/rooms/api/rooms-api"

export function RoomManagerDashboard() {
  const { roomId } = useParams<{ roomId: string }>()
  const { room, members, loading: roomLoading, refetch: refetchRoom } = useRoom(roomId!)
  const { expenses, loading: expLoading, createExpense, deleteExpense } = useExpenses(roomId!)
  const { bills, loading: billsLoading, generateBill, reopenBill } = useBills(roomId!)

  const [expFormOpen, setExpFormOpen] = useState(false)
  const [genBillOpen, setGenBillOpen] = useState(false)
  const [reopenOpen, setReopenOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [selectedBillId, setSelectedBillId] = useState<string>("")
  const [paymentUserId, setPaymentUserId] = useState<string>("")
  const [activeBillId, setActiveBillId] = useState<string>("")

  const activeBill = bills.find((b) => b._id === activeBillId) ?? bills[0] ?? null
  const currentBillId = activeBill?._id ?? ""

  const { recordPayment } = useBillPayments(roomId!, currentBillId)

  function handleRecordPayment(userId: string) {
    setPaymentUserId(userId)
    setPaymentOpen(true)
  }

  async function handleAddMember(userId: string) {
    await roomsApi.addMember(roomId!, userId)
    await refetchRoom()
  }

  async function handleDeactivateMember(memberId: string) {
    await roomsApi.deactivateMember(roomId!, memberId)
    await refetchRoom()
  }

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{room?.name ?? "Room"}</h1>
          {room?.description && (
            <p className="text-sm text-muted-foreground">{room.description}</p>
          )}
        </div>
        <Badge variant={room?.isActive ? "default" : "secondary"}>
          {room?.isActive ? "Active" : "Inactive"}
        </Badge>
      </div>

      <Tabs defaultValue="expenses">
        <TabsList>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="bills">Bill Summary</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>

        {/* Expenses Tab */}
        <TabsContent value="expenses" className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-muted-foreground">All Expenses</h2>
            <Button size="sm" onClick={() => setExpFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Expense
            </Button>
          </div>
          <ExpenseTable
            expenses={expenses}
            loading={expLoading}
            canEdit
            onDelete={async (id) => {
              try {
                await deleteExpense(id)
                toast.success("Expense deleted")
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed to delete")
              }
            }}
          />
        </TabsContent>

        {/* Bills Tab */}
        <TabsContent value="bills" className="space-y-4 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            {bills.length > 0 && (
              <Select
                value={activeBillId || bills[0]?._id}
                onValueChange={(v) => { if (v) setActiveBillId(v) }}
              >
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  {bills.map((b) => (
                    <SelectItem key={b._id} value={b._id}>
                      {b.period}
                      {b.status === "locked" ? " 🔒" : " 📝"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setGenBillOpen(true)}>
                <FileText className="mr-2 h-4 w-4" />
                Generate Bill
              </Button>
              {activeBill?.status === "locked" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedBillId(activeBill._id)
                    setReopenOpen(true)
                  }}
                >
                  <Unlock className="mr-2 h-4 w-4" />
                  Reopen
                </Button>
              )}
            </div>
          </div>

          {activeBill && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Period: <strong className="text-foreground">{activeBill.period}</strong></span>
              <span>·</span>
              <Badge variant={activeBill.status === "locked" ? "secondary" : "outline"}>
                {activeBill.status === "locked" ? "Locked" : "Draft"}
              </Badge>
              <span>v{activeBill.version}</span>
            </div>
          )}

          <BillSummaryTable
            bill={activeBill}
            members={members}
            loading={billsLoading}
            onRecordPayment={handleRecordPayment}
          />
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members" className="pt-4">
          <MemberManagement
            roomId={roomId!}
            members={members}
            onAdd={handleAddMember}
            onDeactivate={handleDeactivateMember}
          />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <ExpenseForm
        open={expFormOpen}
        onOpenChange={setExpFormOpen}
        members={members}
        onSubmit={async (data) => { await createExpense(data) }}
      />

      <GenerateBillDialog
        open={genBillOpen}
        onOpenChange={setGenBillOpen}
        onConfirm={async (period) => {
          const bill = await generateBill(period)
          toast.success(`Bill generated for ${period}`)
          setActiveBillId(bill._id)
        }}
      />

      <ReopenBillDialog
        open={reopenOpen}
        onOpenChange={setReopenOpen}
        period={activeBill?.period ?? ""}
        onConfirm={async () => {
          await reopenBill(selectedBillId)
          toast.success("Bill reopened")
        }}
      />

      <PaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        members={members}
        preselectedUserId={paymentUserId}
        onSubmit={async (data) => { await recordPayment(data) }}
      />
    </div>
  )
}
