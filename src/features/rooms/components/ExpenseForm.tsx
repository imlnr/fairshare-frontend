import { useState } from "react"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"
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
import { cn } from "@/lib/utils"
import type { RoomMember, CreateExpenseInput } from "@/features/rooms/types"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  members: RoomMember[]
  onSubmit: (data: CreateExpenseInput) => Promise<void>
}

export function ExpenseForm({ open, onOpenChange, members, onSubmit }: Props) {
  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState<Date>(new Date())
  const [calOpen, setCalOpen] = useState(false)
  const [presentIds, setPresentIds] = useState<Set<string>>(
    () => new Set(members.filter((m) => m.isActive).map((m) => m.userId._id))
  )
  const [submitting, setSubmitting] = useState(false)

  const activeMembers = members.filter((m) => m.isActive)

  function toggleMember(userId: string) {
    setPresentIds((prev) => {
      const next = new Set(prev)
      if (next.has(userId)) {
        next.delete(userId)
      } else {
        next.add(userId)
      }
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!title.trim() || !amount || presentIds.size === 0) return
    try {
      setSubmitting(true)
      await onSubmit({
        title: title.trim(),
        amount: parseFloat(amount),
        description: description.trim() || undefined,
        date: date.toISOString(),
        presentMemberIds: Array.from(presentIds),
      })
      toast.success("Expense added")
      onOpenChange(false)
      setTitle("")
      setAmount("")
      setDescription("")
      setDate(new Date())
      setPresentIds(new Set(members.filter((m) => m.isActive).map((m) => m.userId._id)))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add expense")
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
            <Label>Present Members</Label>
            <div className="max-h-40 overflow-y-auto rounded-lg border p-2 space-y-2">
              {activeMembers.length === 0 && (
                <p className="text-sm text-muted-foreground">No active members</p>
              )}
              {activeMembers.map((m) => (
                <div key={m.userId._id} className="flex items-center justify-between gap-2">
                  <span className="text-sm">{m.userId.name}</span>
                  <Switch
                    checked={presentIds.has(m.userId._id)}
                    onCheckedChange={() => toggleMember(m.userId._id)}
                    aria-label={`Toggle ${m.userId.name}`}
                  />
                </div>
              ))}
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
              disabled={submitting || !title.trim() || !amount || presentIds.size === 0}
            >
              {submitting ? "Adding..." : "Add Expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
