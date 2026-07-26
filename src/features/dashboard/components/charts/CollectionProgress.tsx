import { ChartCard } from "@/features/dashboard/components/charts/ChartCard"
import { cn } from "@/lib/utils"

type Props = {
  rate: number
  openBalance: number
}

export function CollectionProgress({ rate, openBalance }: Props) {
  const clamped = Math.max(0, Math.min(100, rate))

  return (
    <ChartCard title="Collection progress" description="Payments vs amounts due on latest bills">
      <div className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-3xl font-semibold tabular-nums">{clamped.toFixed(0)}%</p>
            <p className="text-xs text-muted-foreground">Collection rate</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-medium tabular-nums">₹{openBalance.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Still outstanding</p>
          </div>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              clamped >= 80 ? "bg-emerald-500" : clamped >= 50 ? "bg-amber-500" : "bg-destructive"
            )}
            style={{ width: `${clamped}%` }}
          />
        </div>
      </div>
    </ChartCard>
  )
}
