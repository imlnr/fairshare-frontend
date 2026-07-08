import { useAuth } from "@/features/auth/context/auth-context"

export function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="flex min-h-[60vh] flex-1 flex-col gap-4 rounded-xl border border-dashed border-border bg-muted/20 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Welcome back{user ? `, ${user.name}` : ""}. Your sidebar layout is ready.
        </p>
      </div>
      {user ? (
        <div className="rounded-lg border border-border bg-background p-4 text-sm">
          <p>
            Role: <span className="font-medium">{user.role.name}</span>
          </p>
          <p className="mt-1 text-muted-foreground">
            Permissions loaded: {user.permissions.length}
          </p>
        </div>
      ) : null}
    </div>
  )
}
