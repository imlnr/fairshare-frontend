import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { PeriodAmount } from "@/features/dashboard/types"
import { ChartCard } from "@/features/dashboard/components/charts/ChartCard"

type Props = {
  spend: PeriodAmount[]
  payments: PeriodAmount[]
}

export function MonthlyCompareChart({ spend, payments }: Props) {
  const paymentMap = new Map(payments.map((p) => [p.period, p.amount]))
  const data = spend.map((s) => ({
    period: s.period,
    label: s.period.slice(2),
    spend: s.amount,
    payments: paymentMap.get(s.period) ?? 0,
  }))

  return (
    <ChartCard title="Spend vs payments" description="Monthly comparison">
      {data.every((d) => d.spend === 0 && d.payments === 0) ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No data in this range.</p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
                formatter={(value: number, name: string) => [
                  `₹${Number(value).toFixed(2)}`,
                  name === "spend" ? "Spend" : "Payments",
                ]}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                  background: "var(--popover)",
                  color: "var(--popover-foreground)",
                }}
              />
              <Legend />
              <Bar dataKey="spend" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="payments" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  )
}
