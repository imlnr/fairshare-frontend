import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { DoorOpen, MoreHorizontal, Plus, Power } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useRooms } from "@/features/rooms/hooks/use-room"
import { roomsApi } from "@/features/rooms/api/rooms-api"
import type { Room } from "@/features/rooms/types"

export function MyRoomsPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { rooms, loading, refetch } = useRooms()
  const [createOpen, setCreateOpen] = useState(false)
  const [formData, setFormData] = useState({ name: "", description: "" })
  const [submitting, setSubmitting] = useState(false)
  const [roomToToggle, setRoomToToggle] = useState<Room | null>(null)
  const [toggling, setToggling] = useState(false)

  async function handleCreate() {
    if (!formData.name.trim()) return
    try {
      setSubmitting(true)
      const room = await roomsApi.create(formData)
      toast.success("Room created")
      setCreateOpen(false)
      setFormData({ name: "", description: "" })
      await refetch()
      navigate(`/rooms/${room._id}`)
    } catch (err) {
      toast.fromError(err, "Failed to create room")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggleActive() {
    if (!roomToToggle) return
    try {
      setToggling(true)
      if (roomToToggle.isActive) {
        await roomsApi.delete(roomToToggle._id)
        toast.success("Room deactivated")
      } else {
        await roomsApi.update(roomToToggle._id, { isActive: true })
        toast.success("Room reactivated")
      }
      setRoomToToggle(null)
      await refetch()
    } catch (err) {
      toast.fromError(err, "Failed to update room")
    } finally {
      setToggling(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">My Rooms</h1>
          <p className="text-sm text-muted-foreground">
            Create and manage the rooms you are responsible for.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Room
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl border bg-muted/40" />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed bg-muted/20 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <DoorOpen className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">No rooms yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Create your first room to start tracking shared expenses and generating bills.
            </p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create your first room
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <Card
              key={room._id}
              className={`cursor-pointer transition-colors hover:border-primary/40 hover:bg-muted/20 ${
                !room.isActive ? "opacity-80" : ""
              }`}
              onClick={() => navigate(`/rooms/${room._id}`)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{room.name}</CardTitle>
                  <div className="flex items-center gap-1">
                    <Badge variant={room.isActive ? "default" : "secondary"}>
                      {room.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Room actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                        {room.isActive ? (
                          <DropdownMenuItem onClick={() => navigate(`/rooms/${room._id}`)}>
                            Open room
                          </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuItem onClick={() => setRoomToToggle(room)}>
                          <Power className="mr-2 h-4 w-4" />
                          {room.isActive ? "Deactivate room" : "Reactivate room"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <CardDescription>
                  {room.description?.trim() || "No description provided."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation()
                    navigate(`/rooms/${room._id}`)
                  }}
                >
                  {room.isActive ? "Open room" : "View room"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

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
                placeholder="e.g. Apartment 4B"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-desc">Description</Label>
              <Input
                id="room-desc"
                placeholder="Optional description"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={submitting || !formData.name.trim()}>
              {submitting ? "Creating..." : "Create room"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(roomToToggle)} onOpenChange={(open) => !open && setRoomToToggle(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {roomToToggle?.isActive ? "Deactivate room?" : "Reactivate room?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {roomToToggle?.isActive
                ? `"${roomToToggle.name}" will be hidden from members and you won't be able to add expenses until it is reactivated.`
                : `"${roomToToggle?.name}" will become active again and members can access it.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={toggling}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant={roomToToggle?.isActive ? "destructive" : "default"}
              onClick={handleToggleActive}
              disabled={toggling}
            >
              {toggling
                ? "Saving..."
                : roomToToggle?.isActive
                  ? "Deactivate"
                  : "Reactivate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
