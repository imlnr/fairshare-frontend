import { useState } from "react"
import { Plus, MoreHorizontal, UserCog, Power } from "lucide-react"
import { toast } from "sonner"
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRooms } from "@/features/rooms/hooks/use-room"
import { roomsApi } from "@/features/rooms/api/rooms-api"

export function AdminRoomsPage() {
  const { rooms, loading, refetch } = useRooms()
  const [createOpen, setCreateOpen] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)
  const [selectedRoomId, setSelectedRoomId] = useState("")
  const [formData, setFormData] = useState({ name: "", description: "" })
  const [managerId, setManagerId] = useState("")
  const [submitting, setSubmitting] = useState(false)

  async function handleCreate() {
    if (!formData.name.trim()) return
    try {
      setSubmitting(true)
      await roomsApi.create(formData)
      toast.success("Room created")
      setCreateOpen(false)
      setFormData({ name: "", description: "" })
      await refetch()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create room")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAssignManager() {
    if (!managerId.trim()) return
    try {
      setSubmitting(true)
      await roomsApi.assignManager(selectedRoomId, managerId)
      toast.success("Manager assigned")
      setAssignOpen(false)
      setManagerId("")
      await refetch()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to assign manager")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggleActive(roomId: string, isActive: boolean) {
    try {
      await roomsApi.update(roomId, { isActive: !isActive })
      toast.success(isActive ? "Room deactivated" : "Room activated")
      await refetch()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update room")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Rooms</h1>
          <p className="text-sm text-muted-foreground">Manage all rooms and assign managers.</p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Room
        </Button>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[60px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={4}>
                    <div className="h-4 animate-pulse rounded bg-muted" />
                  </TableCell>
                </TableRow>
              ))
            ) : rooms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                  No rooms yet. Create your first room.
                </TableCell>
              </TableRow>
            ) : (
              rooms.map((room) => (
                <TableRow key={room._id}>
                  <TableCell className="font-medium">{room.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {room.description ?? "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={room.isActive ? "default" : "secondary"}>
                      {room.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedRoomId(room._id)
                            setAssignOpen(true)
                          }}
                        >
                          <UserCog className="mr-2 h-4 w-4" />
                          Assign Manager
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleToggleActive(room._id, room.isActive)}
                        >
                          <Power className="mr-2 h-4 w-4" />
                          {room.isActive ? "Deactivate" : "Activate"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create Room Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Room</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="room-name">Name</Label>
              <Input
                id="room-name"
                placeholder="e.g. Family Room"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-desc">Description</Label>
              <Input
                id="room-desc"
                placeholder="Optional description"
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={submitting || !formData.name.trim()}>
              {submitting ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Manager Dialog */}
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Manager</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="manager-id">User ID</Label>
            <Input
              id="manager-id"
              placeholder="Enter user ID"
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Enter the MongoDB ObjectId of the user to make them the room manager.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignManager} disabled={submitting || !managerId.trim()}>
              {submitting ? "Assigning..." : "Assign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
