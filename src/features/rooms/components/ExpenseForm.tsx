import { useEffect, useMemo, useState } from "react"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PersonName, formatPersonLabel } from "@/features/rooms/components/PersonName"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Expense, ExpenseParticipant, CreateExpenseInput } from "@/features/rooms/types"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  participants: ExpenseParticipant[]
  currentUserId?: string
  /** When set, form runs in edit mode and prefills fields. */
  expense?: Expense | null
  onSubmit: (data: CreateExpenseInput) => Promise<void>
}

function getActiveParticipantIds(participants: ExpenseParticipant[]) {
  return participants.filter((p) => p.isActive).map((p) => p.userId)
}

export function ExpenseForm({
  open,
  onOpenChange,
  participants,
  currentUserId,
  expense,
  onSubmit,
}: Props) {
  const toast = useToast()
  const isEdit = Boolean(expense)
  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState<Date>(new Date())
  const [calOpen, setCalOpen] = useState(false)
  const [paidByUserId, setPaidByUserId] = useState("")
  const [presentIds, setPresentIds] = useState<Set<string>>(new Set())
  const [submitting, setSubmitting] = useState(false)

  const activeParticipants = participants.filter((p) => p.isActive)
  const payerItems = useMemo(
    () =>
      Object.fromEntries(
        activeParticipants.map((p) => [p.userId, formatPersonLabel(p)])
      ),
    [activeParticipants]
  )

  useEffect(() => {
    if (!open) return

    if (expense) {
      setTitle(expense.title)
      setAmount(String(expense.amount))
      setDescription(expense.description ?? "")
      setDate(new Date(expense.date))
      setPaidByUserId(expense.paidByUserId ?? "")
      setPresentIds(new Set(expense.presentMemberIds))
      return
    }

    const activeIds = getActiveParticipantIds(participants)
    const defaultPaidBy =
      (currentUserId && activeIds.includes(currentUserId) ? currentUserId : activeIds[0]) ?? ""

    setTitle("")
    setAmount("")
    setDescription("")
    setDate(new Date())
    setPaidByUserId(defaultPaidBy)
    setPresentIds(new Set(activeIds))
  }, [open, participants, currentUserId, expense])

  function toggleMember(userId: string) {
    setPresentIds((prev) => {
      const next = new Set(prev)
      if (next.has(userId)) {
        if (userId === paidByUserId) return prev
        next.delete(userId)
      } else {
        next.add(userId)
      }
      return next
    })
  }

  function handlePaidByChange(userId: string) {
    setPaidByUserId(userId)
    setPresentIds((prev) => {
      const next = new Set(prev)
      next.add(userId)
      return next
    })
  }

  function resetForm() {
    const activeIds = getActiveParticipantIds(participants)
    const defaultPaidBy =
      (currentUserId && activeIds.includes(currentUserId) ? currentUserId : activeIds[0]) ?? ""

    setTitle("")
    setAmount("")
    setDescription("")
    setDate(new Date())
    setPaidByUserId(defaultPaidBy)
    setPresentIds(new Set(activeIds))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!title.trim() || !amount || !paidByUserId || presentIds.size === 0) return
    try {
      setSubmitting(true)
      await onSubmit({
        title: title.trim(),
        amount: parseFloat(amount),
        description: description.trim() || undefined,
        date: date.toISOString(),
        paidByUserId,
        presentMemberIds: Array.from(presentIds),
      })
      toast.success(isEdit ? "Expense updated" : "Expense added")
      onOpenChange(false)
      resetForm()
    } catch (err) {
      toast.fromError(err, isEdit ? "Failed to update expense" : "Failed to add expense")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(90vh,720px)] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 border-b px-4 py-4 pr-12">
          <DialogTitle>{isEdit ? "Edit Expense" : "Add Expense"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-4 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="exp-title">Title</Label>
                <Input
                  id="exp-title"
                  placeholder="e.g. Electricity bill"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="exp-amount">Amount (₹)</Label>
                <Input
                  id="exp-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Paid by</Label>
                <Select
                  items={payerItems}
                  value={paidByUserId}
                  onValueChange={(v) => v && handlePaidByChange(v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Who paid?" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeParticipants.map((p) => (
                      <SelectItem key={p.userId} value={p.userId} className="min-w-0">
                        <PersonName name={p.name} email={p.email} className="max-w-64 text-sm" />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Date</Label>
              <Popover open={calOpen} onOpenChange={setCalOpen}>
                <PopoverTrigger
                  className={cn(
                    "flex h-9 w-full items-center justify-start gap-2 rounded-lg border border-input bg-transparent px-3 py-2 text-sm ring-offset-background",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{date ? format(date, "PPP") : "Pick a date"}</span>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d: Date | undefined) => {
                      if (d) {
                        setDate(d)
                        setCalOpen(false)
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="exp-desc">Description</Label>
              <Textarea
                id="exp-desc"
                placeholder="Optional notes"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <div>
                <Label>Present members</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Who should split this expense. Exact shares are calculated and saved by the
                  server when you save.
                </p>
              </div>

              <div className="max-h-52 overflow-x-hidden overflow-y-auto rounded-lg border">
                {activeParticipants.length === 0 ? (
                  <p className="p-3 text-sm text-muted-foreground">No active participants</p>
                ) : (
                  <ul className="divide-y">
                    {activeParticipants.map((p) => {
                      const isPayer = p.userId === paidByUserId
                      const isPresent = presentIds.has(p.userId)

                      return (
                        <li
                          key={p.userId}
                          className="flex items-center gap-3 px-3 py-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex min-w-0 items-center gap-2">
                              <PersonName
                                name={p.name}
                                email={p.email}
                                className="min-w-0 flex-1 text-sm font-medium"
                              />
                              {isPayer ? (
                                <Badge variant="secondary" className="shrink-0 text-[10px]">
                                  Paid
                                </Badge>
                              ) : null}
                              {p.role === "manager" ? (
                                <Badge variant="outline" className="shrink-0 text-[10px]">
                                  Manager
                                </Badge>
                              ) : null}
                              {isPresent ? (
                                <span className="shrink-0 text-xs text-muted-foreground">
                                  Included
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <div className="relative isolate shrink-0 overflow-hidden py-1">
                            <Switch
                              size="sm"
                              checked={isPresent}
                              disabled={isPayer}
                              onCheckedChange={() => toggleMember(p.userId)}
                              aria-label={`Toggle ${p.name}`}
                            />
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>

              {presentIds.size === 0 && (
                <p className="text-xs text-destructive">At least one member must be present</p>
              )}
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none border-t px-4 py-3 sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                submitting || !title.trim() || !amount || !paidByUserId || presentIds.size === 0
              }
            >
              {submitting
                ? isEdit
                  ? "Saving..."
                  : "Adding..."
                : isEdit
                  ? "Save changes"
                  : "Add Expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
