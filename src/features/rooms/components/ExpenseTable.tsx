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
import { Lock, Trash2 } from "lucide-react"
import { format } from "date-fns"
import type { Expense } from "@/features/rooms/types"

type Props = {
  expenses: Expense[]
  loading: boolean
  onDelete?: (id: string) => void
  canEdit?: boolean
}

export function ExpenseTable({ expenses, loading, onDelete, canEdit }: Props) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Period</TableHead>
            <TableHead>Members</TableHead>
            <TableHead>Status</TableHead>
            {canEdit && <TableHead className="w-[80px]" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell colSpan={canEdit ? 7 : 6}>
                  <div className="h-4 animate-pulse rounded bg-muted" />
                </TableCell>
              </TableRow>
            ))
          ) : expenses.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={canEdit ? 7 : 6}
                className="py-8 text-center text-muted-foreground"
              >
                No expenses yet.
              </TableCell>
            </TableRow>
          ) : (
            expenses.map((exp) => (
              <TableRow key={exp._id}>
                <TableCell className="font-medium">{exp.title}</TableCell>
                <TableCell>₹{exp.amount.toFixed(2)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {format(new Date(exp.date), "dd MMM yyyy")}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{exp.billPeriod}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {exp.presentMemberIds.length}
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
                    <div className="flex gap-1">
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
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
