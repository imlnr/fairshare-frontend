import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import type { DashboardRange, DashboardRoomOption } from "@/features/dashboard/types"

const RANGE_LABELS: Record<DashboardRange, string> = {
  "3m": "Last 3 months",
  "6m": "Last 6 months",
  "12m": "Last 12 months",
  ytd: "Year to date",
  all: "All time",
}

type Props = {
  title: string
  subtitle?: string
  range: DashboardRange
  onRangeChange: (range: DashboardRange) => void
  rooms: DashboardRoomOption[]
  roomId?: string
  onRoomChange: (roomId: string | undefined) => void
  onRetry?: () => void
  showRetry?: boolean
  children: React.ReactNode
}

export function DashboardShell({
  title,
  subtitle,
  range,
  onRangeChange,
  rooms,
  roomId,
  onRoomChange,
  onRetry,
  showRetry,
  children,
}: Props) {
  const rangeItems = Object.fromEntries(
    (Object.keys(RANGE_LABELS) as DashboardRange[]).map((key) => [key, RANGE_LABELS[key]])
  )
  const roomItems = {
    all: "All rooms",
    ...Object.fromEntries(rooms.map((r) => [r.id, r.name])),
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {rooms.length > 1 ? (
            <Select
              items={roomItems}
              value={roomId || "all"}
              onValueChange={(v) => onRoomChange(!v || v === "all" ? undefined : v)}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Room" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All rooms</SelectItem>
                {rooms.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          <Select
            items={rangeItems}
            value={range}
            onValueChange={(v) => {
              if (v) onRangeChange(v as DashboardRange)
            }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Range" />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(RANGE_LABELS) as DashboardRange[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {RANGE_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {showRetry && onRetry ? (
            <Button size="sm" variant="outline" onClick={onRetry}>
              Retry
            </Button>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  )
}
