import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Lock, Trash2, Users } from "lucide-react"
import { format } from "date-fns"
import type { Expense, ExpenseMemberShare, ExpenseParticipant } from "@/features/rooms/types"

type Props = {
  expenses: Expense[]
  loading: boolean
  participants?: ExpenseParticipant[]
  onDelete?: (id: string) => void
  canEdit?: boolean
}

function formatMoney(amount: number) {
  return `₹${amount.toFixed(2)}`
}

function SplitWithHover({
  amount,
  memberShares,
  nameMap,
}: {
  amount: number
  memberShares: ExpenseMemberShare[]
  nameMap: Map<string, string>
}) {
  const count = memberShares.length

  if (count === 0) {
    return <span className="text-sm text-muted-foreground">—</span>
  }

  return (
    <HoverCard>
      <HoverCardTrigger
        delay={200}
        closeDelay={100}
        render={
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-sm font-medium text-foreground underline-offset-4 transition-colors hover:bg-muted hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        }
      >
        <Users className="size-3.5 text-muted-foreground" />
        <span>{count}</span>
        <span className="font-normal text-muted-foreground">
          {count === 1 ? "person" : "people"}
        </span>
      </HoverCardTrigger>

      <HoverCardContent align="start" className="w-72 p-0">
        <div className="border-b px-3 py-2">
          <p className="font-medium">Split details</p>
          <p className="text-xs text-muted-foreground">
            {count} {count === 1 ? "person" : "people"} · {formatMoney(amount)} total
          </p>
        </div>
        <ul className="max-h-56 overflow-y-auto py-1">
          {memberShares.map(({ userId, share }) => {
            const name = nameMap.get(userId) ?? "Unknown"
            return (
              <li
                key={userId}
                className="flex items-center justify-between gap-3 px-3 py-1.5 text-sm"
              >
                <span className="min-w-0 truncate">{name}</span>
                <span className="shrink-0 font-medium tabular-nums">{formatMoney(share)}</span>
              </li>
            )
          })}
        </ul>
      </HoverCardContent>
    </HoverCard>
  )
}

export function ExpenseTable({
  expenses,
  loading,
  participants = [],
  onDelete,
  canEdit,
}: Props) {
  const nameMap = new Map(participants.map((p) => [p.userId, p.name]))
  const colSpan = canEdit ? 7 : 6

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Expense</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>Paid by</TableHead>
            <TableHead className="text-right">Each</TableHead>
            <TableHead>Split with</TableHead>
            <TableHead>Status</TableHead>
            {canEdit && <TableHead className="w-[56px]" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell colSpan={colSpan}>
                  <div className="h-4 animate-pulse rounded bg-muted" />
                </TableCell>
              </TableRow>
            ))
          ) : expenses.length === 0 ? (
            <TableRow>
              <TableCell colSpan={colSpan} className="py-8 text-center text-muted-foreground">
                No expenses yet.
              </TableCell>
            </TableRow>
          ) : (
            expenses.map((exp) => {
              const paidByName = exp.paidByUserId
                ? (nameMap.get(exp.paidByUserId) ?? "Unknown")
                : "—"
              const shares = exp.memberShares ?? []
              const eachLabel =
                shares.length > 0
                  ? formatMoney(Math.min(...shares.map((s) => s.share)))
                  : "—"

              return (
                <TableRow key={exp._id}>
                  <TableCell>
                    <div className="min-w-0">
                      <p className="font-medium">{exp.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(exp.date), "dd MMM yyyy")}
                        <span className="mx-1">·</span>
                        {exp.billPeriod}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatMoney(exp.amount)}
                  </TableCell>
                  <TableCell className="max-w-[140px] truncate text-sm">{paidByName}</TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground tabular-nums">
                    {eachLabel}
                  </TableCell>
                  <TableCell>
                    <SplitWithHover
                      amount={exp.amount}
                      memberShares={shares}
                      nameMap={nameMap}
                    />
                  </TableCell>
                  <TableCell>
                    {exp.isLocked ? (
                      <Badge variant="secondary" className="gap-1">
                        <Lock className="h-3 w-3" />
                        Locked
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      >
                        Draft
                      </Badge>
                    )}
                  </TableCell>
                  {canEdit && (
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={exp.isLocked}
                        onClick={() => onDelete?.(exp._id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="sr-only">Delete</span>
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
