import { useCallback, useEffect, useMemo, useState } from "react"
import { RefreshCw, Shield } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { rbacApi, type RbacMatrix, type RbacPermission } from "@/features/rbac/api/rbac-api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"

function groupByResource(permissions: RbacPermission[]) {
  const groups = new Map<string, RbacPermission[]>()
  for (const permission of permissions) {
    const list = groups.get(permission.resource) ?? []
    list.push(permission)
    groups.set(permission.resource, list)
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))
}

export function AdminRolesPermissionsPage() {
  const toast = useToast()
  const [matrix, setMatrix] = useState<RbacMatrix | null>(null)
  const [loading, setLoading] = useState(true)
  const [savingRoleId, setSavingRoleId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Record<string, Set<string>>>({})

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const data = await rbacApi.getMatrix()
      setMatrix(data)
      const next: Record<string, Set<string>> = {}
      for (const role of data.roles) {
        next[role.id] = new Set(role.permissionIds)
      }
      setDraft(next)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load roles")
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    void load()
  }, [load])

  const modules = useMemo(
    () => (matrix ? groupByResource(matrix.permissions) : []),
    [matrix]
  )

  const isDirty = (roleId: string) => {
    if (!matrix) return false
    const role = matrix.roles.find((r) => r.id === roleId)
    if (!role) return false
    const current = draft[roleId] ?? new Set()
    if (current.size !== role.permissionIds.length) return true
    return role.permissionIds.some((id) => !current.has(id))
  }

  const togglePermission = (roleId: string, permissionId: string, enabled: boolean) => {
    setDraft((prev) => {
      const next = new Set(prev[roleId] ?? [])
      if (enabled) next.add(permissionId)
      else next.delete(permissionId)
      return { ...prev, [roleId]: next }
    })
  }

  const saveRole = async (roleId: string) => {
    try {
      setSavingRoleId(roleId)
      const permissionIds = [...(draft[roleId] ?? [])]
      const updated = await rbacApi.setRolePermissions(roleId, permissionIds)
      setMatrix((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          roles: prev.roles.map((role) =>
            role.id === roleId
              ? { ...role, permissionIds: updated.permissionIds }
              : role
          ),
        }
      })
      setDraft((prev) => ({
        ...prev,
        [roleId]: new Set(updated.permissionIds),
      }))
      toast.success("Permissions updated")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save permissions")
    } finally {
      setSavingRoleId(null)
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">Roles &amp; Permissions</h1>
          <p className="text-sm text-muted-foreground">
            Toggle module access per role. Changes apply after save for that role.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="size-4" />
          Refresh
        </Button>
      </div>

      {loading || !matrix ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl border bg-muted/40" />
          ))}
        </div>
      ) : (
        <div className="min-w-0 space-y-6">
          {matrix.roles.map((role) => {
            const dirty = isDirty(role.id)
            const enabled = draft[role.id] ?? new Set()

            return (
              <section key={role.id} className="min-w-0 overflow-hidden rounded-xl border">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-4 py-3">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <Shield className="size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="font-medium">{role.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {role.key}
                        {role.description ? ` · ${role.description}` : ""}
                      </p>
                    </div>
                    <Badge variant="secondary">{enabled.size} permissions</Badge>
                  </div>
                  <Button
                    size="sm"
                    className="shrink-0"
                    disabled={!dirty || savingRoleId === role.id}
                    onClick={() => void saveRole(role.id)}
                  >
                    {savingRoleId === role.id ? "Saving..." : "Save"}
                  </Button>
                </div>

                <div className="divide-y">
                  {modules.map(([resource, permissions]) => (
                    <div key={`${role.id}-${resource}`} className="min-w-0 px-4 py-3">
                      <p className="mb-3 text-sm font-medium capitalize">{resource}</p>
                      <ul className="min-w-0 space-y-2">
                        {permissions.map((permission) => (
                          <li
                            key={permission.id}
                            className="flex min-w-0 items-center gap-3 rounded-lg border px-3 py-2"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-mono text-xs">{permission.key}</p>
                              {permission.description ? (
                                <p className="truncate text-xs text-muted-foreground">
                                  {permission.description}
                                </p>
                              ) : null}
                            </div>
                            <Badge variant="outline" className="shrink-0">
                              {permission.action}
                            </Badge>
                            <Switch
                              className="shrink-0"
                              checked={enabled.has(permission.id)}
                              onCheckedChange={(checked) =>
                                togglePermission(role.id, permission.id, Boolean(checked))
                              }
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
