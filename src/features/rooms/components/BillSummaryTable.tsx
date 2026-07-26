import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ArrowRight, CreditCard } from "lucide-react"
import type { Bill, ExpenseParticipant, RoomMember } from "@/features/rooms/types"

type Props = {
  bill: Bill | null
  members: RoomMember[]
  participants?: ExpenseParticipant[]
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

function formatMoney(amount: number): string {
  return `₹${amount.toFixed(2)}`
}

function buildNameMap(
  members: RoomMember[],
  participants: ExpenseParticipant[] = []
): Map<string, string> {
  const map = new Map<string, string>()

  for (const participant of participants) {
    map.set(participant.userId, participant.name)
  }

  for (const member of members) {
    map.set(member.userId._id, member.userId.name)
  }

  return map
}

function resolveName(map: Map<string, string>, userId: string): string {
  return map.get(userId) ?? "Unknown member"
}

function BillSummarySkeleton({ showPaymentCol }: { showPaymentCol: boolean }) {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell>
            <Skeleton className="h-4 w-36" />
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="ml-auto h-4 w-16" />
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="ml-auto h-4 w-16" />
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="ml-auto h-4 w-14" />
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="ml-auto h-4 w-16" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-16 rounded-full" />
          </TableCell>
          {showPaymentCol ? (
            <TableCell>
              <Skeleton className="ml-auto h-7 w-7 rounded-md" />
            </TableCell>
          ) : null}
        </TableRow>
      ))}
    </>
  )
}

export function BillSummaryTable({
  bill,
  members,
  participants = [],
  loading,
  onRecordPayment,
}: Props) {
  const nameMap = buildNameMap(members, participants)
  const transfers = bill?.settlementTransfers ?? []
  const colSpan = onRecordPayment ? 8 : 7

  return (
    <div className="space-y-4">
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead className="text-right">Share</TableHead>
              <TableHead className="text-right">Fronted</TableHead>
              <TableHead className="text-right">Settled</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead>Meaning</TableHead>
              <TableHead>Status</TableHead>
              {onRecordPayment && <TableHead className="w-[80px]" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <BillSummarySkeleton showPaymentCol={Boolean(onRecordPayment)} />
            ) : !bill || bill.memberSummaries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colSpan} className="py-8 text-center text-muted-foreground">
                  No bill generated yet.
                </TableCell>
              </TableRow>
            ) : (
              bill.memberSummaries.map((s) => {
                const name = resolveName(nameMap, s.userId)
                const owes = s.finalAmount > 0.009
                const owed = s.finalAmount < -0.009

                return (
                  <TableRow key={s.userId}>
                    <TableCell className="font-medium">{name}</TableCell>
                    <TableCell className="text-right">{formatMoney(s.currentShare)}</TableCell>
                    <TableCell className="text-right text-emerald-600 dark:text-emerald-400">
                      {s.netPaidFor > 0 ? formatMoney(s.netPaidFor) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {s.paymentsReceived > 0 ? formatMoney(s.paymentsReceived) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          owes
                            ? "font-semibold text-destructive"
                            : owed
                              ? "font-semibold text-emerald-600 dark:text-emerald-400"
                              : "font-semibold"
                        }
                      >
                        {owes
                          ? `+${formatMoney(s.finalAmount)}`
                          : owed
                            ? `-${formatMoney(Math.abs(s.finalAmount))}`
                            : formatMoney(0)}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {owes
                        ? `Owes ${formatMoney(s.finalAmount)}`
                        : owed
                          ? `To receive ${formatMoney(Math.abs(s.finalAmount))}`
                          : "All settled"}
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

      {loading ? (
        <div className="space-y-3 rounded-lg border p-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-56" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : null}

      {!loading && bill && transfers.length > 0 && (
        <div className="rounded-lg border p-4">
          <h3 className="text-sm font-medium">Who pays whom</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Suggested settlements so everyone ends up even for this bill.
          </p>
          <ul className="mt-3 space-y-2">
            {transfers.map((transfer) => (
              <li
                key={`${transfer.fromUserId}-${transfer.toUserId}-${transfer.amount}`}
                className="flex flex-wrap items-center gap-2 rounded-md bg-muted/40 px-3 py-2 text-sm"
              >
                <span className="font-medium">{resolveName(nameMap, transfer.fromUserId)}</span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-medium">{resolveName(nameMap, transfer.toUserId)}</span>
                <span className="ml-auto font-semibold text-foreground">
                  {formatMoney(transfer.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!loading && bill && transfers.length === 0 && bill.memberSummaries.length > 0 && (
        <div className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
          No pending settlements — everyone is even for this bill.
        </div>
      )}
    </div>
  )
}
