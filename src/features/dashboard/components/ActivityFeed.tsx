import { formatDistanceToNow } from "date-fns"
import { CreditCard, FileText, Receipt } from "lucide-react"
import type { ActivityItem } from "@/features/dashboard/types"
import { InsightCard } from "@/features/dashboard/components/InsightCard"

function formatMoney(amount: number) {
  return `₹${amount.toFixed(2)}`
}

const icons = {
  expense: Receipt,
  bill: FileText,
  payment: CreditCard,
}

type Props = {
  items: ActivityItem[]
}

export function ActivityFeed({ items }: Props) {
  if (items.length === 0) {
    return (
      <InsightCard title="Recent activity">
        <p className="text-sm text-muted-foreground">No recent activity in this range.</p>
      </InsightCard>
    )
  }

  return (
    <InsightCard title="Recent activity">
      <ul className="space-y-3">
        {items.map((item) => {
          const Icon = icons[item.type]
          return (
            <li key={item.id} className="flex items-start gap-3">
              <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                <Icon className="size-3.5 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  {typeof item.amount === "number" ? (
                    <span className="shrink-0 text-sm font-medium tabular-nums">
                      {formatMoney(item.amount)}
                    </span>
                  ) : null}
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {item.roomName}
                  {item.subtitle ? ` · ${item.subtitle}` : ""}
                  {" · "}
                  {formatDistanceToNow(new Date(item.at), { addSuffix: true })}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </InsightCard>
  )
}
