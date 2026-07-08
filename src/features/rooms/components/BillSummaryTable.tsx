import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CreditCard } from "lucide-react"
import type { Bill, RoomMember } from "@/features/rooms/types"

type Props = {
  bill: Bill | null
  members: RoomMember[]
  loading: boolean
  onRecordPayment?: (userId: string) => void
}

function SettlementBadge({ status }: { status: string }) {
  if (status === "settled") {
    return (
      <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
        Settled
      </Badge>
    )
  }
  if (status === "partial") {
    return (
      <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30">
        Partial
      </Badge>
    )
  }
  return <Badge variant="destructive">Pending</Badge>
}

export function BillSummaryTable({ bill, members, loading, onRecordPayment }: Props) {
  const memberMap = new Map(
    members.map((m) => [m.userId._id, m.userId])
  )

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead className="text-right">Share</TableHead>
            <TableHead className="text-right">Prev Pending</TableHead>
            <TableHead className="text-right">Paid</TableHead>
            <TableHead className="text-right">Final</TableHead>
            <TableHead>Status</TableHead>
            {onRecordPayment && <TableHead className="w-[80px]" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell colSpan={onRecordPayment ? 7 : 6}>
                  <div className="h-4 animate-pulse rounded bg-muted" />
                </TableCell>
              </TableRow>
            ))
          ) : !bill || bill.memberSummaries.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={onRecordPayment ? 7 : 6}
                className="py-8 text-center text-muted-foreground"
              >
                No bill generated yet.
              </TableCell>
            </TableRow>
          ) : (
            bill.memberSummaries.map((s) => {
              const member = memberMap.get(s.userId)
              return (
                <TableRow key={s.userId}>
                  <TableCell className="font-medium">
                    {member?.name ?? s.userId.slice(-6)}
                  </TableCell>
                  <TableCell className="text-right">₹{s.currentShare.toFixed(2)}</TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {s.previousPending > 0 ? `₹${s.previousPending.toFixed(2)}` : "—"}
                  </TableCell>
                  <TableCell className="text-right text-emerald-600 dark:text-emerald-400">
                    {s.paymentsReceived > 0 ? `₹${s.paymentsReceived.toFixed(2)}` : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={
                        s.finalAmount > 0
                          ? "font-semibold text-destructive"
                          : "font-semibold text-emerald-600 dark:text-emerald-400"
                      }
                    >
                      {s.finalAmount > 0 ? `+₹${s.finalAmount.toFixed(2)}` : `-₹${Math.abs(s.finalAmount).toFixed(2)}`}
                    </span>
                  </TableCell>
                  <TableCell>
                    <SettlementBadge status={s.settlementStatus} />
                  </TableCell>
                  {onRecordPayment && (
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={s.settlementStatus === "settled"}
                        onClick={() => onRecordPayment(s.userId)}
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        <span className="sr-only">Record Payment</span>
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </div>
  )
}
