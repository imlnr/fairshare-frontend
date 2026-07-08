type PlaceholderPageProps = {
  title: string
  description: string
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="flex min-h-[60vh] flex-1 flex-col gap-4 rounded-xl border border-dashed border-border bg-muted/20 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-background text-sm text-muted-foreground">
        {title} module coming next.
      </div>
    </div>
  )
}
