import { Link } from "react-router-dom"
import { ArrowDownLeft, ArrowUpRight } from "lucide-react"
import { format } from "date-fns"
import { KpiCard, KpiGrid } from "@/features/dashboard/components/KpiCard"
import { InsightCard } from "@/features/dashboard/components/InsightCard"
import { ActivityFeed } from "@/features/dashboard/components/ActivityFeed"
import { PendingActionsList } from "@/features/dashboard/components/PendingActionsList"
import { SpendTrendChart } from "@/features/dashboard/components/charts/SpendTrendChart"
import type { MemberDashboardData } from "@/features/dashboard/types"
import { cn } from "@/lib/utils"

function money(n: number) {
  return `₹${n.toFixed(2)}`
}

type Props = {
  data: MemberDashboardData
  readOnly?: boolean
}

export function MemberDashboardView({ data }: Props) {
  return (
    <div className="space-y-6">
      <KpiGrid>
        <KpiCard
          label="My spend this month"
          value={money(data.kpis.mySpendThisMonth)}
          trendPct={data.kpis.spendMomPct}
          hint="vs prior month"
        />
        <KpiCard label="Outstanding" value={money(data.kpis.myOutstanding)} hint="you still owe" />
        <KpiCard label="You owe" value={money(data.kpis.amountIOwe)} />
        <KpiCard label="Owed to you" value={money(data.kpis.amountOwedToMe)} />
        <KpiCard label="Settled rooms" value={String(data.kpis.mySettledCount)} />
      </KpiGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <InsightCard title="Settlements" footer="From your latest bill in each room">
          {data.settlements.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open settlements. You&apos;re clear.</p>
          ) : (
            <ul className="space-y-2">
              {data.settlements.map((s, i) => (
                <li
                  key={`${s.roomId}-${s.fromUserId}-${s.toUserId}-${i}`}
                  className="flex items-center gap-3 rounded-lg border px-3 py-2.5"
                >
                  <div
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-md",
                      s.direction === "owe"
                        ? "bg-amber-500/15 text-amber-600"
                        : "bg-emerald-500/15 text-emerald-600"
                    )}
                  >
                    {s.direction === "owe" ? (
                      <ArrowUpRight className="size-4" />
                    ) : (
                      <ArrowDownLeft className="size-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {s.direction === "owe"
                        ? `Pay ${s.toName}`
                        : `Receive from ${s.fromName}`}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{s.roomName}</p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">
                    {money(s.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </InsightCard>
        <PendingActionsList actions={data.pendingActions} />
      </div>

      <SpendTrendChart
        title="My spending trend"
        description="Your share of expenses over time"
        data={data.spendTrend}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <InsightCard title="Payment history">
          {data.paymentHistory.length === 0 ? (
            <p className="text-sm text-muted-foreground">No payments recorded yet.</p>
          ) : (
            <ul className="divide-y">
              {data.paymentHistory.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{p.roomName}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.period} · {format(new Date(p.paidAt), "dd MMM yyyy")}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-medium tabular-nums">
                    {money(p.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </InsightCard>

        <InsightCard title="Your rooms">
          {data.roomSummaries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No room summaries yet.</p>
          ) : (
            <ul className="divide-y">
              {data.roomSummaries.map((r) => (
                <li key={r.roomId} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link
                      to={`/rooms/${r.roomId}/expenses`}
                      className="truncate text-sm font-medium hover:underline"
                    >
                      {r.roomName}
                    </Link>
                    <p className="text-xs capitalize text-muted-foreground">
                      {r.settlementStatus === "none" ? "No bill yet" : r.settlementStatus}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-medium tabular-nums">
                    {money(r.outstanding)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </InsightCard>
      </div>

      <ActivityFeed items={data.recentActivity} />
    </div>
  )
}
