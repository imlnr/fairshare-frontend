import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import {
  getExpenseMutateBlockReason,
  isWithinExpenseEditWindow,
} from "@/features/rooms/utils/expense-edit-window"
import { PersonName } from "@/features/rooms/components/PersonName"
import { Eye, Lock, MoreHorizontal, Pencil, Trash2, Users } from "lucide-react"
import { format } from "date-fns"
import type { Expense, ExpenseMemberShare, ExpenseParticipant } from "@/features/rooms/types"

type Props = {
  expenses: Expense[]
  loading: boolean
  participants?: ExpenseParticipant[]
  currentUserId?: string
  isManager?: boolean
  emptyMessage?: string
  onEdit?: (expense: Expense) => void
  onDelete?: (id: string) => void
}

type PersonInfo = { name: string; email?: string }

function formatMoney(amount: number) {
  return `₹${amount.toFixed(2)}`
}

function SplitWithHover({
  amount,
  memberShares,
  people,
}: {
  amount: number
  memberShares: ExpenseMemberShare[]
  people: Map<string, PersonInfo>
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

      <HoverCardContent align="start" className="w-80 p-0">
        <div className="border-b px-3 py-2">
          <p className="font-medium">Split details</p>
          <p className="text-xs text-muted-foreground">
            {count} {count === 1 ? "person" : "people"} · {formatMoney(amount)} total
          </p>
        </div>
        <ul className="max-h-56 overflow-y-auto py-1">
          {memberShares.map(({ userId, share }) => {
            const person = people.get(userId)
            return (
              <li
                key={userId}
                className="flex items-center justify-between gap-3 px-3 py-1.5 text-sm"
              >
                <PersonName
                  name={person?.name}
                  email={person?.email}
                  className="min-w-0 flex-1"
                />
                <span className="shrink-0 font-medium tabular-nums">{formatMoney(share)}</span>
              </li>
            )
          })}
        </ul>
      </HoverCardContent>
    </HoverCard>
  )
}

function ExpenseDetailsDialog({
  expense,
  open,
  onOpenChange,
  people,
}: {
  expense: Expense | null
  open: boolean
  onOpenChange: (open: boolean) => void
  people: Map<string, PersonInfo>
}) {
  if (!expense) return null

  const paidBy = expense.paidByUserId ? people.get(expense.paidByUserId) : undefined
  const shares = expense.memberShares ?? []
  const withinWindow = isWithinExpenseEditWindow(expense.createdAt)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{expense.title}</DialogTitle>
        </DialogHeader>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">Amount</dt>
            <dd className="font-medium tabular-nums">{formatMoney(expense.amount)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">Date</dt>
            <dd>{format(new Date(expense.date), "PPP")}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">Bill period</dt>
            <dd>{expense.billPeriod}</dd>
          </div>
          <div className="flex min-w-0 items-center justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">Paid by</dt>
            <dd className="min-w-0 max-w-[65%] text-right">
              <PersonName name={paidBy?.name} email={paidBy?.email} className="justify-end" />
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">Status</dt>
            <dd>
              {expense.isLocked ? (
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
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">Added</dt>
            <dd className="text-right">
              {format(new Date(expense.createdAt), "PPp")}
              {!expense.isLocked && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {withinWindow
                    ? "Editable for 24 hours after adding"
                    : "Edit window closed"}
                </p>
              )}
            </dd>
          </div>
          {expense.description ? (
            <div className="space-y-1 border-t pt-3">
              <dt className="text-muted-foreground">Description</dt>
              <dd className="whitespace-pre-wrap">{expense.description}</dd>
            </div>
          ) : null}
          {shares.length > 0 ? (
            <div className="space-y-2 border-t pt-3">
              <dt className="text-muted-foreground">Split with</dt>
              <dd>
                <ul className="space-y-1.5">
                  {shares.map(({ userId, share }) => {
                    const person = people.get(userId)
                    return (
                      <li key={userId} className="flex min-w-0 justify-between gap-3">
                        <PersonName
                          name={person?.name}
                          email={person?.email}
                          className="min-w-0 flex-1"
                        />
                        <span className="shrink-0 tabular-nums font-medium">
                          {formatMoney(share)}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
      </DialogContent>
    </Dialog>
  )
}

export function ExpenseTable({
  expenses,
  loading,
  participants = [],
  currentUserId,
  isManager,
  emptyMessage = "No expenses yet.",
  onEdit,
  onDelete,
}: Props) {
  const toast = useToast()
  const people = new Map(
    participants.map((p) => [p.userId, { name: p.name, email: p.email }])
  )
  const [detailsExpense, setDetailsExpense] = useState<Expense | null>(null)

  function mutateBlockReason(exp: Expense) {
    return getExpenseMutateBlockReason({
      isLocked: exp.isLocked,
      createdAt: exp.createdAt,
      paidByUserId: exp.paidByUserId,
      currentUserId,
      isManager,
    })
  }

  function handleEdit(exp: Expense) {
    const reason = mutateBlockReason(exp)
    if (reason) {
      toast.error(reason)
      return
    }
    onEdit?.(exp)
  }

  function handleDelete(exp: Expense) {
    const reason = mutateBlockReason(exp)
    if (reason) {
      toast.error(reason)
      return
    }
    onDelete?.(exp._id)
  }

  return (
    <>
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
              <TableHead className="w-[56px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={7}>
                    <div className="h-4 animate-pulse rounded bg-muted" />
                  </TableCell>
                </TableRow>
              ))
            ) : expenses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              expenses.map((exp) => {
                const paidBy = exp.paidByUserId ? people.get(exp.paidByUserId) : undefined
                const shares = exp.memberShares ?? []
                const eachLabel =
                  shares.length > 0
                    ? formatMoney(Math.min(...shares.map((s) => s.share)))
                    : "—"
                const blockReason = mutateBlockReason(exp)
                const canMutate = !blockReason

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
                    <TableCell className="max-w-[180px]">
                      <PersonName name={paidBy?.name} email={paidBy?.email} />
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground tabular-nums">
                      {eachLabel}
                    </TableCell>
                    <TableCell>
                      <SplitWithHover
                        amount={exp.amount}
                        memberShares={shares}
                        people={people}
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
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-40">
                          <DropdownMenuItem onClick={() => setDetailsExpense(exp)}>
                            <Eye />
                            View details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className={cn(!canMutate && "opacity-50")}
                            onClick={() => handleEdit(exp)}
                          >
                            <Pencil />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            className={cn(!canMutate && "opacity-50")}
                            onClick={() => handleDelete(exp)}
                          >
                            <Trash2 />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      <ExpenseDetailsDialog
        expense={detailsExpense}
        open={Boolean(detailsExpense)}
        onOpenChange={(open) => {
          if (!open) setDetailsExpense(null)
        }}
        people={people}
      />
    </>
  )
}
