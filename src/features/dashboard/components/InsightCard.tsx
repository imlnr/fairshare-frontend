import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Props = {
  title: string
  children: React.ReactNode
  className?: string
  footer?: React.ReactNode
}

export function InsightCard({ title, children, className, footer }: Props) {
  return (
    <Card className={cn(className)}>
      <CardHeader className="border-b">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-4">{children}</CardContent>
      {footer ? <div className="border-t px-4 py-3 text-xs text-muted-foreground">{footer}</div> : null}
    </Card>
  )
}
