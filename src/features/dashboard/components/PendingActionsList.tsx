import { Link } from "react-router-dom"
import { AlertCircle, Info, TriangleAlert } from "lucide-react"
import type { PendingAction } from "@/features/dashboard/types"
import { InsightCard } from "@/features/dashboard/components/InsightCard"
import { cn } from "@/lib/utils"

const iconBySeverity = {
  info: Info,
  warning: TriangleAlert,
  critical: AlertCircle,
}

type Props = {
  actions: PendingAction[]
}

export function PendingActionsList({ actions }: Props) {
  if (actions.length === 0) {
    return (
      <InsightCard title="Pending actions">
        <p className="text-sm text-muted-foreground">You&apos;re all caught up.</p>
      </InsightCard>
    )
  }

  return (
    <InsightCard title="Pending actions">
      <ul className="space-y-2">
        {actions.map((action) => {
          const Icon = iconBySeverity[action.severity]
          const content = (
            <div className="flex gap-3 rounded-lg border px-3 py-2.5 transition-colors hover:bg-muted/50">
              <Icon
                className={cn(
                  "mt-0.5 size-4 shrink-0",
                  action.severity === "critical" && "text-destructive",
                  action.severity === "warning" && "text-amber-600 dark:text-amber-400",
                  action.severity === "info" && "text-muted-foreground"
                )}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{action.title}</p>
                <p className="truncate text-xs text-muted-foreground">{action.description}</p>
              </div>
            </div>
          )

          return (
            <li key={action.id}>
              {action.href ? <Link to={action.href}>{content}</Link> : content}
            </li>
          )
        })}
      </ul>
    </InsightCard>
  )
}
