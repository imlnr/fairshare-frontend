import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { ChartCard } from "@/features/dashboard/components/charts/ChartCard"

const COLORS = [
  "hsl(222 70% 45%)",
  "hsl(160 60% 40%)",
  "hsl(32 90% 48%)",
  "hsl(280 55% 48%)",
  "hsl(0 70% 50%)",
  "hsl(200 70% 42%)",
  "hsl(45 90% 45%)",
  "hsl(340 65% 48%)",
]

type Slice = { name: string; value: number }

type Props = {
  title: string
  description?: string
  data: Slice[]
}

export function DistributionChart({ title, description, data }: Props) {
  const filtered = data.filter((d) => d.value > 0)

  return (
    <ChartCard title={title} description={description}>
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Nothing to distribute yet.</p>
      ) : (
        <div className="flex h-64 flex-col items-center gap-2 sm:flex-row">
          <div className="h-48 w-full sm:h-full sm:flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={filtered}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {filtered.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`₹${Number(value).toFixed(2)}`, "Amount"]}
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid var(--border)",
                    background: "var(--popover)",
                    color: "var(--popover-foreground)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="w-full space-y-1.5 sm:w-40">
            {filtered.slice(0, 6).map((item, i) => (
              <li key={item.name} className="flex items-center gap-2 text-xs">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: COLORS[i % COLORS.length] }}
                />
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <span className="tabular-nums text-muted-foreground">
                  ₹{item.value.toFixed(0)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ChartCard>
  )
}
