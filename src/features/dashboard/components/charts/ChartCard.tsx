import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Props = {
  title: string
  description?: string
  className?: string
  children: React.ReactNode
}

export function ChartCard({ title, description, className, children }: Props) {
  return (
    <Card className={cn(className)}>
      <CardHeader className="border-b">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </CardHeader>
      <CardContent className="pt-4">{children}</CardContent>
    </Card>
  )
}
