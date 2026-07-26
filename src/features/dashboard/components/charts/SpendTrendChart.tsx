import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { PeriodAmount } from "@/features/dashboard/types"
import { ChartCard } from "@/features/dashboard/components/charts/ChartCard"

type Props = {
  title?: string
  description?: string
  data: PeriodAmount[]
  color?: string
}

export function SpendTrendChart({
  title = "Spend trend",
  description = "Total expenses by bill period",
  data,
  color = "var(--primary)",
}: Props) {
  const chartData = data.map((d) => ({
    ...d,
    label: d.period.slice(2),
  }))

  return (
    <ChartCard title={title} description={description}>
      {data.every((d) => d.amount === 0) ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No spend in this range.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis
                tickLine={false}
                axisLine={false}
                fontSize={11}
                width={48}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                formatter={(value: number) => [`₹${Number(value).toFixed(2)}`, "Amount"]}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.period ?? ""}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                  background: "var(--popover)",
                  color: "var(--popover-foreground)",
                }}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke={color}
                fill="url(#spendFill)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  )
}
