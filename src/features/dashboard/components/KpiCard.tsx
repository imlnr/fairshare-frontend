import { TrendingDown, TrendingUp, Minus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Props = {
  label: string
  value: string
  hint?: string
  trendPct?: number | null
  className?: string
}

export function KpiCard({ label, value, hint, trendPct, className }: Props) {
  return (
    <Card size="sm" className={cn("gap-2", className)}>
      <CardHeader className="pb-0">
        <CardTitle className="text-xs font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {typeof trendPct === "number" ? <TrendBadge value={trendPct} /> : null}
          {hint ? <span>{hint}</span> : null}
        </div>
      </CardContent>
    </Card>
  )
}

export function KpiGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">{children}</div>
  )
}

export function TrendBadge({ value }: { value: number }) {
  const Icon = value > 0.5 ? TrendingUp : value < -0.5 ? TrendingDown : Minus
  const tone =
    value > 0.5
      ? "text-amber-600 dark:text-amber-400"
      : value < -0.5
        ? "text-emerald-600 dark:text-emerald-400"
        : "text-muted-foreground"

  return (
    <span className={cn("inline-flex items-center gap-0.5 font-medium tabular-nums", tone)}>
      <Icon className="size-3" />
      {value > 0 ? "+" : ""}
      {value.toFixed(1)}%
    </span>
  )
}
