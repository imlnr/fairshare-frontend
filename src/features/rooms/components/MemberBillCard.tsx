import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { format } from "date-fns"
import type { Bill, Expense } from "@/features/rooms/types"

type Props = {
  bill: Bill
  userId: string
  expenses: Expense[]
}

export function MemberBillCard({ bill, userId, expenses }: Props) {
  const summary = bill.memberSummaries.find((s) => s.userId === userId)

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

  // Filter expenses where this member was present
  const myExpenses = expenses.filter((e) =>
    e.presentMemberIds.includes(userId)
  )

  return (
    <div className="space-y-4">
      {/* Top Card */}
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
              {isPayable ? "Amount you owe" : isReceivable ? "Amount you're owed" : "Settled up"}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-4 border-t pt-4 text-sm">
            <div>
              <p className="text-muted-foreground">Your share</p>
              <p className="font-medium">₹{summary.currentShare.toFixed(2)}</p>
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
              <p className="text-muted-foreground">Paid</p>
              <p className="font-medium text-emerald-600 dark:text-emerald-400">
                {summary.paymentsReceived > 0
                  ? `₹${summary.paymentsReceived.toFixed(2)}`
                  : "—"}
              </p>
            </div>
          </div>

          {summary.netPaidFor > 0 && (
            <div className="mt-2 rounded-md bg-muted/50 px-3 py-2 text-sm">
              You fronted <strong>₹{summary.netPaidFor.toFixed(2)}</strong> for others this period.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expense Breakdown Accordion */}
      {myExpenses.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-muted-foreground">Expense Breakdown</p>
          <Accordion className="rounded-lg border">
            {myExpenses.map((exp) => {
              const share = exp.amount / exp.presentMemberIds.length
              return (
                <AccordionItem key={exp._id} value={exp._id} className="px-4">
                  <AccordionTrigger className="text-sm">
                    <span className="flex-1 text-left">{exp.title}</span>
                    <span className="mr-4 text-muted-foreground">₹{share.toFixed(2)}</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <p>
                        Total: <span className="text-foreground">₹{exp.amount.toFixed(2)}</span>
                        {" · "}
                        Split among {exp.presentMemberIds.length} members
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
