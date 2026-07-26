import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { ArrowRight } from "lucide-react"
import { format } from "date-fns"
import type { Bill, Expense, ExpenseParticipant } from "@/features/rooms/types"

type Props = {
  bill: Bill
  userId: string
  expenses: Expense[]
  participants?: ExpenseParticipant[]
}

export function MemberBillCard({
  bill,
  userId,
  expenses,
  participants = [],
}: Props) {
  const summary = bill.memberSummaries.find((s) => s.userId === userId)
  const nameMap = new Map(participants.map((p) => [p.userId, p.name]))

  if (!summary) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No summary found for your account in this bill.
        </CardContent>
      </Card>
    )
  }

  const isPayable = summary.finalAmount > 0
  const isReceivable = summary.finalAmount < 0
  const myTransfers = (bill.settlementTransfers ?? []).filter(
    (t) => t.fromUserId === userId || t.toUserId === userId
  )

  const myExpenses = expenses.filter((e) =>
    (e.memberShares ?? []).some((s) => s.userId === userId) ||
    e.presentMemberIds.includes(userId)
  )

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Your Bill — {bill.period}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">v{bill.version}</Badge>
              <Badge variant={bill.status === "locked" ? "secondary" : "outline"}>
                {bill.status === "locked" ? "Locked" : "Draft"}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-1">
            <p className="text-4xl font-bold tracking-tight">
              <span
                className={
                  isPayable
                    ? "text-destructive"
                    : isReceivable
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-foreground"
                }
              >
                {isPayable
                  ? `₹${summary.finalAmount.toFixed(2)}`
                  : isReceivable
                    ? `-₹${Math.abs(summary.finalAmount).toFixed(2)}`
                    : "₹0.00"}
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              {isPayable
                ? "Amount you owe"
                : isReceivable
                  ? "Amount you're owed"
                  : "Settled up"}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 border-t pt-4 text-sm sm:grid-cols-4">
            <div>
              <p className="text-muted-foreground">Your share</p>
              <p className="font-medium">₹{summary.currentShare.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">You fronted</p>
              <p className="font-medium text-emerald-600 dark:text-emerald-400">
                {summary.netPaidFor > 0 ? `₹${summary.netPaidFor.toFixed(2)}` : "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Prev. pending</p>
              <p className="font-medium">
                {summary.previousPending !== 0
                  ? `₹${summary.previousPending.toFixed(2)}`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Settled</p>
              <p className="font-medium">
                {summary.paymentsReceived > 0
                  ? `₹${summary.paymentsReceived.toFixed(2)}`
                  : "—"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {myTransfers.length > 0 && (
        <div className="rounded-lg border p-4">
          <h3 className="text-sm font-medium">Your settlements</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Who you should pay, or who should pay you.
          </p>
          <ul className="mt-3 space-y-2">
            {myTransfers.map((transfer) => {
              const youPay = transfer.fromUserId === userId
              const otherId = youPay ? transfer.toUserId : transfer.fromUserId
              const otherName = nameMap.get(otherId) ?? "Unknown member"

              return (
                <li
                  key={`${transfer.fromUserId}-${transfer.toUserId}-${transfer.amount}`}
                  className="flex flex-wrap items-center gap-2 rounded-md bg-muted/40 px-3 py-2 text-sm"
                >
                  {youPay ? (
                    <>
                      <span>Pay</span>
                      <span className="font-medium">{otherName}</span>
                    </>
                  ) : (
                    <>
                      <span className="font-medium">{otherName}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>pays you</span>
                    </>
                  )}
                  <span className="ml-auto font-semibold">₹{transfer.amount.toFixed(2)}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {myExpenses.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-muted-foreground">Expense Breakdown</p>
          <Accordion className="rounded-lg border">
            {myExpenses.map((exp) => {
              const myShare =
                exp.memberShares?.find((s) => s.userId === userId)?.share ?? null
              const paidByName = exp.paidByUserId
                ? (nameMap.get(exp.paidByUserId) ?? "Unknown")
                : "—"

              return (
                <AccordionItem key={exp._id} value={exp._id} className="px-4">
                  <AccordionTrigger className="text-sm">
                    <span className="flex-1 text-left">{exp.title}</span>
                    <span className="mr-4 text-muted-foreground">
                      {myShare !== null ? `₹${myShare.toFixed(2)}` : "—"}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <p>
                        Total: <span className="text-foreground">₹{exp.amount.toFixed(2)}</span>
                        {" · "}
                        Split among {exp.memberShares?.length || exp.presentMemberIds.length}{" "}
                        members
                      </p>
                      <p>
                        Paid by: <span className="text-foreground">{paidByName}</span>
                      </p>
                      <p>Date: {format(new Date(exp.date), "dd MMM yyyy")}</p>
                      {exp.description && <p>{exp.description}</p>}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )
            })}
          </Accordion>
        </div>
      )}
    </div>
  )
}
