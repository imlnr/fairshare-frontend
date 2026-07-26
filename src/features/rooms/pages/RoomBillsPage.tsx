import { useState } from "react"
import { useOutletContext, useParams, useSearchParams } from "react-router-dom"
import { FileText, Unlock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/features/auth/context/auth-context"
import { useParticipants, useMembers } from "@/features/rooms/hooks/use-room-lists"
import { useExpenses } from "@/features/rooms/hooks/use-expenses"
import { useBills, useBillPayments } from "@/features/rooms/hooks/use-bills"
import { BillSummaryTable } from "@/features/rooms/components/BillSummaryTable"
import { GenerateBillDialog } from "@/features/rooms/components/GenerateBillDialog"
import { ReopenBillDialog } from "@/features/rooms/components/ReopenBillDialog"
import { PaymentDialog } from "@/features/rooms/components/PaymentDialog"
import { MemberBillCard } from "@/features/rooms/components/MemberBillCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { RoomOutletContext } from "@/features/rooms/pages/RoomLayout"

export function RoomBillsPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { isManagerView } = useOutletContext<RoomOutletContext>()
  const { user } = useAuth()
  const toast = useToast()

  const { participants, loading: participantsLoading } = useParticipants(roomId!)
  const { members, loading: membersLoading } = useMembers(roomId!, isManagerView)
  const {
    bills,
    loading: billsLoading,
    generateBill,
    reopenBill,
    refetch: refetchBills,
  } = useBills(roomId!)
  const { expenses, loading: expLoading } = useExpenses(roomId!, undefined, {
    enabled: !isManagerView,
  })

  const namesLoading = participantsLoading || (isManagerView && membersLoading)
  const summaryLoading = billsLoading || namesLoading
  const memberViewLoading = billsLoading || expLoading || participantsLoading

  const [activeBillId, setActiveBillId] = useState(searchParams.get("bill") ?? "")
  const [genBillOpen, setGenBillOpen] = useState(false)
  const [reopenOpen, setReopenOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [selectedBillId, setSelectedBillId] = useState("")
  const [paymentUserId, setPaymentUserId] = useState("")

  const activeBill = bills.find((b) => b._id === activeBillId) ?? bills[0] ?? null
  const { recordPayment } = useBillPayments(roomId!, activeBill?._id ?? "")

  const billSelectItems = Object.fromEntries(
    bills.map((b) => [
      b._id,
      isManagerView
        ? `${b.period}${b.status === "locked" ? " · Locked" : " · Draft"}`
        : b.period,
    ])
  )

  function selectBill(id: string) {
    setActiveBillId(id)
    setSearchParams(id ? { bill: id } : {}, { replace: true })
  }

  if (!isManagerView) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Your Bill</h2>
          {bills.length > 1 ? (
            <Select
              items={billSelectItems}
              value={activeBillId || bills[0]?._id}
              onValueChange={(v) => {
                if (v) selectBill(v)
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
          ) : null}
        </div>

        {memberViewLoading ? (
          <div className="space-y-3">
            <div className="h-40 animate-pulse rounded-lg bg-muted" />
            <div className="h-24 animate-pulse rounded-lg bg-muted" />
          </div>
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
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {bills.length > 0 ? (
          <Select
            items={billSelectItems}
            value={activeBillId || bills[0]?._id}
            onValueChange={(v) => {
              if (v) selectBill(v)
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
        ) : null}
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setGenBillOpen(true)}>
            <FileText className="mr-2 h-4 w-4" />
            Generate Bill
          </Button>
          {activeBill?.status === "locked" ? (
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
          ) : null}
        </div>
      </div>

      {activeBill ? (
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
      ) : null}

      <BillSummaryTable
        bill={activeBill}
        members={members}
        participants={participants}
        loading={summaryLoading}
        onRecordPayment={(userId) => {
          setPaymentUserId(userId)
          setPaymentOpen(true)
        }}
      />

      <GenerateBillDialog
        open={genBillOpen}
        onOpenChange={setGenBillOpen}
        onConfirm={async (period) => {
          const bill = await generateBill(period)
          toast.success(`Bill generated for ${period}`)
          selectBill(bill._id)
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
    </div>
  )
}
