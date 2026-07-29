import { cn } from "@/lib/utils"

type PersonLike = {
  name: string
  email?: string | null
}

/** Full label for titles / select item text. */
export function formatPersonLabel(person: PersonLike | null | undefined, fallback = "Unknown") {
  if (!person?.name) return fallback
  if (!person.email) return person.name
  return `${person.name} (${person.email})`
}

/**
 * Renders `Name (email)` where the email truncates to the parent width
 * and the name stays visible as long as possible.
 */
export function PersonName({
  name,
  email,
  className,
  fallback = "Unknown",
}: {
  name?: string | null
  email?: string | null
  className?: string
  fallback?: string
}) {
  const displayName = name?.trim() || fallback
  const displayEmail = email?.trim()

  if (!displayEmail) {
    return (
      <span className={cn("block min-w-0 truncate", className)} title={displayName}>
        {displayName}
      </span>
    )
  }

  const full = `${displayName} (${displayEmail})`

  return (
    <span className={cn("flex min-w-0 max-w-full items-baseline", className)} title={full}>
      <span className="shrink-0">{displayName}</span>
      <span className="min-w-0 truncate text-muted-foreground">
        &nbsp;({displayEmail})
      </span>
    </span>
  )
}
