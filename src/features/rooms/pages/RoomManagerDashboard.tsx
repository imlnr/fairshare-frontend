import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Plus, Power, Unlock, FileText } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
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
import { useAuth } from "@/features/auth/context/auth-context"

export function RoomManagerDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const { roomId } = useParams<{ roomId: string }>()
  const { room, members, participants, loading: roomLoading, refetch: refetchRoom } = useRoom(
    roomId!,
    { loadMembers: true }
  )
  const { expenses, loading: expLoading, createExpense, deleteExpense } = useExpenses(roomId!)
  const {
    bills,
    loading: billsLoading,
    generateBill,
    reopenBill,
    refetch: refetchBills,
  } = useBills(roomId!)

  const [expFormOpen, setExpFormOpen] = useState(false)
  const [genBillOpen, setGenBillOpen] = useState(false)
  const [reopenOpen, setReopenOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [deactivateOpen, setDeactivateOpen] = useState(false)
  const [deactivating, setDeactivating] = useState(false)
  const [selectedBillId, setSelectedBillId] = useState<string>("")
  const [paymentUserId, setPaymentUserId] = useState<string>("")
  const [activeBillId, setActiveBillId] = useState<string>("")

  const activeBill = bills.find((b) => b._id === activeBillId) ?? bills[0] ?? null
  const currentBillId = activeBill?._id ?? ""
  const billSelectItems = Object.fromEntries(
    bills.map((b) => [
      b._id,
      `${b.period}${b.status === "locked" ? " · Locked" : " · Draft"}`,
    ])
  )

  const { recordPayment } = useBillPayments(roomId!, currentBillId)

  function handleRecordPayment(userId: string) {
    setPaymentUserId(userId)
    setPaymentOpen(true)
  }

  async function handleAddMember(input: { email: string; name: string }) {
    const result = await roomsApi.addMember(roomId!, input)
    await refetchRoom()
    return result
  }

  async function handleToggleMember(memberId: string, isActive: boolean) {
    await roomsApi.updateMemberStatus(roomId!, memberId, isActive)
    await refetchRoom()
  }

  async function handleDeactivateRoom() {
    if (!roomId) return
    try {
      setDeactivating(true)
      if (room?.isActive) {
        await roomsApi.delete(roomId)
        toast.success("Room deactivated")
        navigate("/rooms")
      } else {
        await roomsApi.update(roomId, { isActive: true })
        toast.success("Room reactivated")
        await refetchRoom()
      }
      setDeactivateOpen(false)
    } catch (err) {
      toast.fromError(err, "Failed to update room")
    } finally {
      setDeactivating(false)
    }
  }

  if (roomLoading) {
    return (
      <div className="space-y-2 p-6">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-72" />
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
        <div className="flex items-center gap-2">
          <Badge variant={room?.isActive ? "default" : "secondary"}>
            {room?.isActive ? "Active" : "Inactive"}
          </Badge>
          <Button
            size="sm"
            variant={room?.isActive ? "outline" : "default"}
            onClick={() => setDeactivateOpen(true)}
          >
            <Power className="mr-2 h-4 w-4" />
            {room?.isActive ? "Deactivate" : "Reactivate"}
          </Button>
        </div>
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
            participants={participants}
            loading={expLoading}
            canEdit
            onDelete={async (id) => {
              try {
                await deleteExpense(id)
                toast.success("Expense deleted")
              } catch (err) {
                toast.fromError(err, "Failed to delete")
              }
            }}
          />
        </TabsContent>

        {/* Bills Tab */}
        <TabsContent value="bills" className="space-y-4 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            {bills.length > 0 && (
              <Select
                items={billSelectItems}
                value={activeBillId || bills[0]?._id}
                onValueChange={(v) => {
                  if (v) setActiveBillId(v)
                }}
              >
                <SelectTrigger className="min-w-44">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  {bills.map((b) => (
                    <SelectItem key={b._id} value={b._id}>
                      {b.period}
                      {b.status === "locked" ? " · Locked" : " · Draft"}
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
              <span>
                Period: <strong className="text-foreground">{activeBill.period}</strong>
              </span>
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
            participants={participants}
            loading={billsLoading}
            onRecordPayment={handleRecordPayment}
          />
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members" className="pt-4">
          <MemberManagement
            members={members}
            onAdd={handleAddMember}
            onToggleStatus={handleToggleMember}
          />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <ExpenseForm
        open={expFormOpen}
        onOpenChange={setExpFormOpen}
        participants={participants}
        currentUserId={user?.id}
        onSubmit={async (data) => {
          await createExpense(data)
        }}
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
        onSubmit={async (data) => {
          await recordPayment(data)
          await refetchBills()
        }}
      />

      <AlertDialog open={deactivateOpen} onOpenChange={setDeactivateOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {room?.isActive ? "Deactivate this room?" : "Reactivate this room?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {room?.isActive
                ? "Members will lose access and you won't be able to add expenses until the room is reactivated."
                : "The room will become active again and members can access it."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deactivating}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant={room?.isActive ? "destructive" : "default"}
              onClick={handleDeactivateRoom}
              disabled={deactivating}
            >
              {deactivating ? "Saving..." : room?.isActive ? "Deactivate" : "Reactivate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
