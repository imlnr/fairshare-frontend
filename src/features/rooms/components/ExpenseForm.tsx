import { useEffect, useState } from "react"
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
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { ExpenseParticipant, CreateExpenseInput } from "@/features/rooms/types"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  participants: ExpenseParticipant[]
  currentUserId?: string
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
  onSubmit,
}: Props) {
  const toast = useToast()
  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState<Date>(new Date())
  const [calOpen, setCalOpen] = useState(false)
  const [paidByUserId, setPaidByUserId] = useState("")
  const [presentIds, setPresentIds] = useState<Set<string>>(new Set())
  const [submitting, setSubmitting] = useState(false)

  const activeParticipants = participants.filter((p) => p.isActive)
  const selectedPayer = activeParticipants.find((p) => p.userId === paidByUserId)

  useEffect(() => {
    if (!open) return

    const activeIds = getActiveParticipantIds(participants)
    const defaultPaidBy =
      (currentUserId && activeIds.includes(currentUserId) ? currentUserId : activeIds[0]) ?? ""

    setPaidByUserId(defaultPaidBy)
    setPresentIds(new Set(activeIds))
  }, [open, participants, currentUserId])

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
      toast.success("Expense added")
      onOpenChange(false)
      resetForm()
    } catch (err) {
      toast.fromError(err, "Failed to add expense")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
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
            <Select value={paidByUserId} onValueChange={(v) => v && handlePaidByChange(v)}>
              <SelectTrigger className="w-full">
                <span
                  className={cn(
                    "truncate",
                    !selectedPayer && "text-muted-foreground"
                  )}
                >
                  {selectedPayer?.name ?? "Who paid for this expense?"}
                </span>
              </SelectTrigger>
              <SelectContent>
                {activeParticipants.map((p) => (
                  <SelectItem key={p.userId} value={p.userId}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                <CalendarIcon className="h-4 w-4" />
                {date ? format(date, "PPP") : "Pick a date"}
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
            <Label>Present members</Label>
            <p className="text-xs text-muted-foreground">
              Select who was present for this expense. The person who paid must stay selected.
            </p>
            <div className="max-h-44 space-y-2 overflow-y-auto rounded-lg border p-2">
              {activeParticipants.length === 0 && (
                <p className="text-sm text-muted-foreground">No active participants</p>
              )}
              {activeParticipants.map((p) => {
                const isPayer = p.userId === paidByUserId
                return (
                  <div key={p.userId} className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm">{p.name}</span>
                      {isPayer ? (
                        <Badge variant="secondary" className="text-xs">
                          Paid
                        </Badge>
                      ) : null}
                    </div>
                    <Switch
                      checked={presentIds.has(p.userId)}
                      disabled={isPayer}
                      onCheckedChange={() => toggleMember(p.userId)}
                      aria-label={`Toggle ${p.name}`}
                    />
                  </div>
                )
              })}
            </div>
            {presentIds.size === 0 && (
              <p className="text-xs text-destructive">At least one member must be present</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                submitting || !title.trim() || !amount || !paidByUserId || presentIds.size === 0
              }
            >
              {submitting ? "Adding..." : "Add Expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
