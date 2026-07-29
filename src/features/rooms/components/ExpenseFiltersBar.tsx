import { ListFilter, Search, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PersonName, formatPersonLabel } from "@/features/rooms/components/PersonName"
import {
  DEFAULT_EXPENSE_FILTERS,
  expenseFiltersActive,
  type ExpenseFilterState,
  type ExpenseSortBy,
  type ExpenseSortOrder,
} from "@/features/rooms/utils/expense-filters"
import type { ExpenseParticipant } from "@/features/rooms/types"

type Props = {
  filters: ExpenseFilterState
  onChange: (next: ExpenseFilterState) => void
  participants: ExpenseParticipant[]
}

export function ExpenseFiltersBar({ filters, onChange, participants }: Props) {
  const active = expenseFiltersActive(filters)
  const paidByItems = {
    all: "Anyone",
    ...Object.fromEntries(
      participants.map((p) => [p.userId, formatPersonLabel(p)])
    ),
  }
  const sortByItems: Record<ExpenseSortBy, string> = {
    date: "Date",
    price: "Price",
  }
  const sortOrderItems: Record<ExpenseSortOrder, string> = {
    desc: "Descending",
    asc: "Ascending",
  }

  const patch = (partial: Partial<ExpenseFilterState>) => {
    onChange({ ...filters, ...partial })
  }

  const toggleSplitWith = (userId: string, checked: boolean) => {
    const next = new Set(filters.splitWithUserIds)
    if (checked) next.add(userId)
    else next.delete(userId)
    patch({ splitWithUserIds: [...next] })
  }

  const activeFilterCount = [
    filters.paidByUserId !== "all",
    filters.splitWithUserIds.length > 0,
    filters.minAmount.trim() !== "",
    filters.maxAmount.trim() !== "",
  ].filter(Boolean).length

  return (
    <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={filters.search}
          onChange={(e) => patch({ search: e.target.value })}
          placeholder="Search by name or amount..."
          className="pl-8"
          aria-label="Search expenses"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          items={sortByItems}
          value={filters.sortBy}
          onValueChange={(value) => {
            if (value === "date" || value === "price") patch({ sortBy: value })
          }}
        >
          <SelectTrigger className="w-[7.5rem]" size="sm">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Date</SelectItem>
            <SelectItem value="price">Price</SelectItem>
          </SelectContent>
        </Select>

        <Select
          items={sortOrderItems}
          value={filters.sortOrder}
          onValueChange={(value) => {
            if (value === "asc" || value === "desc") patch({ sortOrder: value })
          }}
        >
          <SelectTrigger className="w-[8.5rem]" size="sm">
            <SelectValue placeholder="Order" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desc">Descending</SelectItem>
            <SelectItem value="asc">Ascending</SelectItem>
          </SelectContent>
        </Select>

        <Popover>
          <PopoverTrigger
            render={
              <Button type="button" variant="outline" size="sm" className="gap-1.5" />
            }
          >
            <ListFilter className="size-3.5" />
            Filters
            {activeFilterCount > 0 ? (
              <Badge variant="secondary" className="h-5 min-w-5 px-1.5">
                {activeFilterCount}
              </Badge>
            ) : null}
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 gap-3 p-3">
            <PopoverHeader>
              <PopoverTitle>Filter expenses</PopoverTitle>
              <PopoverDescription>
                Narrow by who paid, who split, and price range.
              </PopoverDescription>
            </PopoverHeader>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Paid by</Label>
                <Select
                  items={paidByItems}
                  value={filters.paidByUserId}
                  onValueChange={(value) => {
                    if (value) patch({ paidByUserId: value })
                  }}
                >
                  <SelectTrigger className="w-full min-w-0">
                    <SelectValue placeholder="Anyone" />
                  </SelectTrigger>
                  <SelectContent className="min-w-[var(--anchor-width)]">
                    <SelectItem value="all">Anyone</SelectItem>
                    {participants.map((p) => (
                      <SelectItem key={p.userId} value={p.userId} className="min-w-0">
                        <PersonName name={p.name} email={p.email} className="max-w-56 text-sm" />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label>Split with</Label>
                  {filters.splitWithUserIds.length > 0 ? (
                    <button
                      type="button"
                      className="text-xs text-muted-foreground hover:text-foreground"
                      onClick={() => patch({ splitWithUserIds: [] })}
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
                <div className="max-h-44 space-y-1 overflow-y-auto rounded-lg border p-2">
                  {participants.length === 0 ? (
                    <p className="px-1 py-2 text-xs text-muted-foreground">No members</p>
                  ) : (
                    participants.map((p) => {
                      const checked = filters.splitWithUserIds.includes(p.userId)
                      return (
                        <label
                          key={p.userId}
                          className="flex min-w-0 cursor-pointer items-center gap-2 rounded-md px-1.5 py-1.5 hover:bg-muted/60"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(value) =>
                              toggleSplitWith(p.userId, value === true)
                            }
                          />
                          <PersonName
                            name={p.name}
                            email={p.email}
                            className="min-w-0 flex-1 text-sm"
                          />
                        </label>
                      )
                    })
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {filters.splitWithUserIds.length === 0
                    ? "Any split combination"
                    : `Must include all ${filters.splitWithUserIds.length} selected`}
                </p>
              </div>

              <div className="space-y-1.5">
                <Label>Price range</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    placeholder="Min"
                    value={filters.minAmount}
                    onChange={(e) => patch({ minAmount: e.target.value })}
                    aria-label="Minimum amount"
                  />
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    placeholder="Max"
                    value={filters.maxAmount}
                    onChange={(e) => patch({ maxAmount: e.target.value })}
                    aria-label="Maximum amount"
                  />
                </div>
              </div>
            </div>

            {active ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => onChange({ ...DEFAULT_EXPENSE_FILTERS })}
              >
                <X className="size-3.5" />
                Clear all
              </Button>
            ) : null}
          </PopoverContent>
        </Popover>

        {active ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => onChange({ ...DEFAULT_EXPENSE_FILTERS })}
          >
            <X className="size-3.5" />
            Reset
          </Button>
        ) : null}
      </div>
    </div>
  )
}
