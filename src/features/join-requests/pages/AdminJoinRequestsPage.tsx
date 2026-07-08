import { useCallback, useEffect, useState } from "react"
import { Check, ClipboardList, RefreshCw, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  joinRequestsApi,
  type RoomManagerJoinRequest,
} from "@/features/join-requests/api/join-requests-api"

const FILTER_TABS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
] as const

function StatusBadge({ status }: { status: RoomManagerJoinRequest["status"] }) {
  if (status === "approved") {
    return <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">Approved</Badge>
  }
  if (status === "rejected") {
    return <Badge variant="destructive">Rejected</Badge>
  }
  return <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400">Pending</Badge>
}

function EmptyState({ filter }: { filter: string }) {
  const message =
    filter === "pending"
      ? "No pending requests. New room manager applications will appear here."
      : filter === "approved"
        ? "No approved requests yet."
        : filter === "rejected"
          ? "No rejected requests."
          : "No join requests have been submitted yet."

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <ClipboardList className="h-6 w-6 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">No requests found</p>
        <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  )
}

function LoadingRows() {
  return Array.from({ length: 4 }).map((_, i) => (
    <TableRow key={i}>
      <TableCell>
        <div className="h-4 w-28 animate-pulse rounded bg-muted" />
      </TableCell>
      <TableCell>
        <div className="h-4 w-40 animate-pulse rounded bg-muted" />
      </TableCell>
      <TableCell>
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      </TableCell>
      <TableCell>
        <div className="h-4 w-20 animate-pulse rounded bg-muted" />
      </TableCell>
      <TableCell>
        <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
      </TableCell>
      <TableCell>
        <div className="h-8 w-16 animate-pulse rounded bg-muted" />
      </TableCell>
    </TableRow>
  ))
}

export function AdminJoinRequestsPage() {
  const toast = useToast()
  const [requests, setRequests] = useState<RoomManagerJoinRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("pending")
  const [selected, setSelected] = useState<RoomManagerJoinRequest | null>(null)
  const [action, setAction] = useState<"approve" | "reject" | null>(null)
  const [adminNotes, setAdminNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true)
      const data = await joinRequestsApi.list(filter === "all" ? undefined : filter)
      setRequests(data)
    } catch (err) {
      toast.fromError(err, "Failed to load requests")
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    void fetchRequests()
  }, [fetchRequests])

  async function handleConfirm() {
    if (!selected || !action) return
    try {
      setSubmitting(true)
      if (action === "approve") {
        await joinRequestsApi.approve(selected._id, adminNotes || undefined)
        toast.success("Approved. Login credentials sent by email.")
      } else {
        await joinRequestsApi.reject(selected._id, adminNotes || undefined)
        toast.success("Request rejected")
      }
      setSelected(null)
      setAction(null)
      setAdminNotes("")
      await fetchRequests()
    } catch (err) {
      toast.fromError(err, "Action failed")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Join Requests</h1>
          <p className="text-sm text-muted-foreground">
            Review room manager account requests and approve or reject them.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void fetchRequests()}
          disabled={loading}
          className="shrink-0"
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <Tabs value={filter} onValueChange={setFilter} className="gap-4">
        <TabsList variant="line" className="h-auto w-full justify-start gap-1 rounded-none border-b bg-transparent p-0">
          {FILTER_TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="rounded-none px-4 pb-3 pt-1 after:bottom-0"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {FILTER_TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-0 outline-none">
            <div className="rounded-lg border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Organization</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[120px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <LoadingRows />
                  ) : requests.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={6} className="p-0">
                        <EmptyState filter={tab.value} />
                      </TableCell>
                    </TableRow>
                  ) : (
                    requests.map((req) => (
                      <TableRow key={req._id}>
                        <TableCell className="font-medium">{req.name}</TableCell>
                        <TableCell>{req.email}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {req.organization ?? "—"}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(req.createdAt), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={req.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {req.status === "pending" ? (
                            <div className="flex justify-end gap-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700"
                                onClick={() => {
                                  setSelected(req)
                                  setAction("approve")
                                }}
                              >
                                <Check className="h-4 w-4" />
                                <span className="sr-only">Approve</span>
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                onClick={() => {
                                  setSelected(req)
                                  setAction("reject")
                                }}
                              >
                                <X className="h-4 w-4" />
                                <span className="sr-only">Reject</span>
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <Dialog
        open={Boolean(selected && action)}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null)
            setAction(null)
            setAdminNotes("")
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {action === "approve" ? "Approve request" : "Reject request"}
            </DialogTitle>
          </DialogHeader>

          {selected ? (
            <div className="space-y-3 rounded-lg border bg-muted/30 p-4 text-sm">
              <div className="grid gap-2 sm:grid-cols-2">
                <p>
                  <span className="text-muted-foreground">Name</span>
                  <br />
                  <span className="font-medium">{selected.name}</span>
                </p>
                <p>
                  <span className="text-muted-foreground">Email</span>
                  <br />
                  <span className="font-medium">{selected.email}</span>
                </p>
                {selected.phone ? (
                  <p>
                    <span className="text-muted-foreground">Phone</span>
                    <br />
                    <span className="font-medium">{selected.phone}</span>
                  </p>
                ) : null}
                {selected.organization ? (
                  <p>
                    <span className="text-muted-foreground">Organization</span>
                    <br />
                    <span className="font-medium">{selected.organization}</span>
                  </p>
                ) : null}
              </div>
              <p>
                <span className="text-muted-foreground">Message</span>
                <br />
                <span className="leading-relaxed">{selected.message}</span>
              </p>
              {action === "approve" ? (
                <p className="rounded-md border border-emerald-500/20 bg-emerald-500/5 p-3 text-muted-foreground">
                  A Room Manager account will be created and login credentials will be emailed to{" "}
                  <strong className="text-foreground">{selected.email}</strong>.
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="admin-notes">Admin notes (optional)</Label>
            <Textarea
              id="admin-notes"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={2}
              placeholder="Internal notes about this decision..."
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSelected(null)
                setAction(null)
                setAdminNotes("")
              }}
            >
              Cancel
            </Button>
            <Button
              variant={action === "reject" ? "destructive" : "default"}
              onClick={handleConfirm}
              disabled={submitting}
            >
              {submitting ? "Saving..." : action === "approve" ? "Approve & send credentials" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
