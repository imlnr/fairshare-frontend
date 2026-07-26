import { Link } from "react-router-dom"
import { ArrowRight, FileText, Receipt, Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { KpiCard, KpiGrid } from "@/features/dashboard/components/KpiCard"
import { InsightCard } from "@/features/dashboard/components/InsightCard"
import { ActivityFeed } from "@/features/dashboard/components/ActivityFeed"
import { PendingActionsList } from "@/features/dashboard/components/PendingActionsList"
import { SpendTrendChart } from "@/features/dashboard/components/charts/SpendTrendChart"
import { MonthlyCompareChart } from "@/features/dashboard/components/charts/MonthlyCompareChart"
import { DistributionChart } from "@/features/dashboard/components/charts/DistributionChart"
import { CollectionProgress } from "@/features/dashboard/components/charts/CollectionProgress"
import type { ManagerDashboardData } from "@/features/dashboard/types"
import { cn } from "@/lib/utils"

function money(n: number) {
  return `₹${n.toFixed(2)}`
}

type Props = {
  data: ManagerDashboardData
}

export function ManagerDashboardView({ data }: Props) {
  const focusRoomId = data.selectedRoomId ?? data.rooms[0]?.id
  const healthTone =
    data.health.label === "healthy"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      : data.health.label === "watch"
        ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
        : "border-destructive/30 bg-destructive/10 text-destructive"

  return (
    <div className="space-y-6">
      <KpiGrid>
        <KpiCard
          label="Total spend"
          value={money(data.kpis.totalSpend)}
          trendPct={data.kpis.spendMomPct}
          hint="vs prior month"
        />
        <KpiCard label="Active rooms" value={String(data.kpis.activeRooms)} />
        <KpiCard label="Open balance" value={money(data.kpis.openBalance)} hint="to collect" />
        <KpiCard
          label="Collection rate"
          value={`${data.kpis.collectionRate.toFixed(0)}%`}
        />
        <KpiCard label="Expenses" value={String(data.kpis.expenseCount)} />
        <KpiCard label="Locked bills" value={String(data.kpis.lockedBills)} />
      </KpiGrid>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SpendTrendChart data={data.spendTrend} />
        </div>
        <InsightCard title="Room health">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-4xl font-semibold tabular-nums">{data.health.score}</p>
              <Badge variant="outline" className={cn(healthTone)}>
                {data.health.label.replace("_", " ")}
              </Badge>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {data.health.factors.map((f) => (
                <li key={f} className="leading-snug">
                  {f}
                </li>
              ))}
            </ul>
            {focusRoomId ? (
              <div className="flex flex-wrap gap-2 pt-2">
                <Button size="sm" variant="outline" render={<Link to={`/rooms/${focusRoomId}/expenses`} />}>
                  <Receipt className="mr-1.5 size-3.5" />
                  Expenses
                </Button>
                <Button size="sm" variant="outline" render={<Link to={`/rooms/${focusRoomId}/bills`} />}>
                  <FileText className="mr-1.5 size-3.5" />
                  Bills
                </Button>
                <Button size="sm" variant="outline" render={<Link to={`/rooms/${focusRoomId}/members`} />}>
                  <Users className="mr-1.5 size-3.5" />
                  Members
                </Button>
              </div>
            ) : null}
          </div>
        </InsightCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PendingActionsList actions={data.pendingActions} />
        <CollectionProgress rate={data.kpis.collectionRate} openBalance={data.kpis.openBalance} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MonthlyCompareChart spend={data.spendTrend} payments={data.paymentTrend} />
        <DistributionChart
          title={data.selectedRoomId ? "Paid by" : "Spend by room"}
          description={
            data.selectedRoomId
              ? "Who fronted expenses in this range"
              : "Expense totals across rooms"
          }
          data={
            data.selectedRoomId
              ? data.payerContributions.map((p) => ({ name: p.name, value: p.amount }))
              : data.roomBreakdown.map((r) => ({ name: r.roomName, value: r.spend }))
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <InsightCard title="Member balances" footer="From latest bill per room · positive = owes">
          {data.memberBalances.length === 0 ? (
            <p className="text-sm text-muted-foreground">Everyone is settled.</p>
          ) : (
            <ul className="divide-y">
              {data.memberBalances.map((m) => (
                <li
                  key={`${m.roomId}-${m.userId}`}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{m.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{m.roomName}</p>
                  </div>
                  <div className="text-right">
                    <p
                      className={cn(
                        "text-sm font-medium tabular-nums",
                        m.finalAmount > 0 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600"
                      )}
                    >
                      {m.finalAmount > 0 ? "+" : ""}
                      {money(m.finalAmount)}
                    </p>
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      {m.settlementStatus}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </InsightCard>

        <InsightCard title="Who pays whom" footer="Settlement plan from latest bills">
          {data.settlementPreview.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open settlements.</p>
          ) : (
            <ul className="space-y-2">
              {data.settlementPreview.map((s, i) => (
                <li
                  key={`${s.roomId}-${s.fromUserId}-${s.toUserId}-${i}`}
                  className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
                >
                  <span className="min-w-0 flex-1 truncate font-medium">{s.fromName}</span>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate font-medium">{s.toName}</span>
                  <span className="shrink-0 tabular-nums font-medium">{money(s.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </InsightCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <InsightCard title="Rooms overview">
            {data.roomBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground">No expenses in this range.</p>
            ) : (
              <ul className="divide-y">
                {data.roomBreakdown.map((r) => (
                  <li key={r.roomId} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <Link
                        to={`/rooms/${r.roomId}/expenses`}
                        className="truncate text-sm font-medium hover:underline"
                      >
                        {r.roomName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {r.expenseCount} expenses · outstanding {money(r.outstanding)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-medium tabular-nums">
                      {money(r.spend)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </InsightCard>
        </div>
        <ActivityFeed items={data.recentActivity} />
      </div>
    </div>
  )
}
