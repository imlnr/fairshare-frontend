import { useCallback, useEffect, useMemo, useState } from "react"
import { PanelLeft, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { sidebarApi } from "@/features/sidebar/api/sidebar-api"
import type { SidebarMenuItem } from "@/features/sidebar/types"
import { getLucideIcon, LUCIDE_ICON_NAMES } from "@/lib/lucide-icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type FormState = {
  key: string
  title: string
  path: string
  iconName: string
  sortOrder: number
}

function toForm(item?: SidebarMenuItem | null): FormState {
  if (!item) {
    return {
      key: "",
      title: "",
      path: "/",
      iconName: "Circle",
      sortOrder: 100,
    }
  }

  return {
    key: item.key,
    title: item.title,
    path: item.path,
    iconName: item.iconName,
    sortOrder: item.sortOrder,
  }
}

export function AdminSidebarPage() {
  const toast = useToast()
  const [items, setItems] = useState<SidebarMenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<SidebarMenuItem | null>(null)
  const [form, setForm] = useState<FormState>(toForm())

  const iconItems = useMemo(
    () => LUCIDE_ICON_NAMES.map((name) => ({ value: name, label: name })),
    []
  )

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const data = await sidebarApi.list()
      setItems(data)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load sidebar items")
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setForm(toForm())
    setOpen(true)
  }

  const openEdit = (item: SidebarMenuItem) => {
    setEditing(item)
    setForm(toForm(item))
    setOpen(true)
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.path.trim() || !form.iconName.trim()) {
      toast.error("Name, path, and icon are required")
      return
    }
    if (!editing && !form.key.trim()) {
      toast.error("Key is required")
      return
    }

    try {
      setSaving(true)
      const payload = {
        title: form.title.trim(),
        path: form.path.trim(),
        iconName: form.iconName,
        sortOrder: Number(form.sortOrder) || 0,
      }

      if (editing) {
        await sidebarApi.update(editing.id, payload)
        toast.success("Sidebar item updated")
      } else {
        await sidebarApi.create({
          key: form.key.trim(),
          section: "main",
          ...payload,
        })
        toast.success("Sidebar item created")
      }
      setOpen(false)
      await load()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item: SidebarMenuItem) => {
    const confirmed = window.confirm(
      item.isSystem
        ? `Deactivate "${item.title}"?`
        : `Delete "${item.title}"?`
    )
    if (!confirmed) return

    try {
      await sidebarApi.remove(item.id)
      toast.success(item.isSystem ? "Item deactivated" : "Item deleted")
      await load()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Delete failed")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sidebar</h1>
          <p className="text-sm text-muted-foreground">
            Edit menu name, icon, path, and sort order. Role access is managed under Roles &amp;
            Permissions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className="size-4" />
            Refresh
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" />
            Add item
          </Button>
        </div>
      </div>

      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Icon</TableHead>
              <TableHead>Path</TableHead>
              <TableHead>Sort</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <div className="h-8 animate-pulse rounded bg-muted" />
                  </TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <div className="flex flex-col items-center gap-2 py-12 text-center">
                    <PanelLeft className="size-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">No sidebar items yet.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const Icon = getLucideIcon(item.iconName)
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.key}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                        <Icon className="size-4" />
                        {item.iconName}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{item.path}</TableCell>
                    <TableCell>{item.sortOrder}</TableCell>
                    <TableCell>
                      {item.isActive ? (
                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="outline">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" onClick={() => openEdit(item)}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => void handleDelete(item)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit sidebar item" : "Add sidebar item"}</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            {!editing ? (
              <div className="grid gap-2">
                <Label htmlFor="key">Key</Label>
                <Input
                  id="key"
                  value={form.key}
                  onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))}
                  placeholder="my_feature"
                />
              </div>
            ) : null}

            <div className="grid gap-2">
              <Label htmlFor="title">Name</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label>Icon</Label>
              <Select
                items={iconItems}
                value={form.iconName}
                onValueChange={(v) => {
                  if (v) setForm((f) => ({ ...f, iconName: v }))
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Icon" />
                </SelectTrigger>
                <SelectContent>
                  {LUCIDE_ICON_NAMES.map((name) => {
                    const Icon = getLucideIcon(name)
                    return (
                      <SelectItem key={name} value={name}>
                        <span className="flex items-center gap-2">
                          <Icon className="size-4" />
                          {name}
                        </span>
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="path">Path</Label>
              <Input
                id="path"
                value={form.path}
                onChange={(e) => setForm((f) => ({ ...f, path: e.target.value }))}
                placeholder="/dashboard"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="sortOrder">Sort order</Label>
              <Input
                id="sortOrder"
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={() => void handleSave()} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
