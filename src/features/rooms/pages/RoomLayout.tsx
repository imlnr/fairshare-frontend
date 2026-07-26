import { useState } from "react"
import { NavLink, Outlet, useNavigate, useParams } from "react-router-dom"
import { Power } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/features/auth/context/auth-context"
import { useRbac } from "@/hooks/use-rbac"
import { useRoom } from "@/features/rooms/hooks/use-room"
import { roomsApi } from "@/features/rooms/api/rooms-api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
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
import { cn } from "@/lib/utils"

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "inline-flex h-8 items-center justify-center rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors",
    isActive
      ? "bg-background text-foreground shadow-sm"
      : "text-muted-foreground hover:text-foreground"
  )

export type RoomOutletContext = {
  isManagerView: boolean
}

export function RoomLayout() {
  const { roomId } = useParams<{ roomId: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const { isAdmin, isRoomManager, canReadBills } = useRbac()

  const { room, loading, refetch } = useRoom(roomId!)

  // Match backend requireRoomAccess("manager"): this room only, not every room_manager role
  const isManagerView =
    isAdmin ||
    room?.managerId === user?.id ||
    (isRoomManager && room?.createdBy === user?.id)

  const [deactivateOpen, setDeactivateOpen] = useState(false)
  const [deactivating, setDeactivating] = useState(false)

  async function handleDeactivateRoom() {
    if (!roomId) return
    try {
      setDeactivating(true)
      if (room?.isActive) {
        await roomsApi.delete(roomId)
        toast.success("Room deactivated")
        navigate("/rooms")
      } else {
        await roomsApi.update(roomId, { isActive: true })
        toast.success("Room reactivated")
        await refetch()
      }
      setDeactivateOpen(false)
    } catch (err) {
      toast.fromError(err, "Failed to update room")
    } finally {
      setDeactivating(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-2 p-6">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">
            {room?.name ?? "Room"}
          </h1>
          {room?.description ? (
            <p className="text-sm text-muted-foreground">{room.description}</p>
          ) : null}
        </div>
        {isManagerView ? (
          <div className="flex shrink-0 items-center gap-2">
            <Badge variant={room?.isActive ? "default" : "secondary"}>
              {room?.isActive ? "Active" : "Inactive"}
            </Badge>
            <Button
              size="sm"
              variant={room?.isActive ? "outline" : "default"}
              onClick={() => setDeactivateOpen(true)}
            >
              <Power className="mr-2 h-4 w-4" />
              {room?.isActive ? "Deactivate" : "Reactivate"}
            </Button>
          </div>
        ) : null}
      </div>

      <nav className="inline-flex h-9 w-fit items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground md:hidden">
        <NavLink to={`/rooms/${roomId}/expenses`} className={linkClass} end>
          Expenses
        </NavLink>
        {canReadBills ? (
          <NavLink to={`/rooms/${roomId}/bills`} className={linkClass}>
            Bill Summary
          </NavLink>
        ) : null}
        {isManagerView ? (
          <NavLink to={`/rooms/${roomId}/members`} className={linkClass}>
            Members
          </NavLink>
        ) : null}
      </nav>

      <Outlet context={{ isManagerView } satisfies RoomOutletContext} />

      {isManagerView ? (
        <AlertDialog open={deactivateOpen} onOpenChange={setDeactivateOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {room?.isActive ? "Deactivate this room?" : "Reactivate this room?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {room?.isActive
                  ? "Members will lose access and you won't be able to add expenses until the room is reactivated."
                  : "The room will become active again and members can access it."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deactivating}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant={room?.isActive ? "destructive" : "default"}
                onClick={handleDeactivateRoom}
                disabled={deactivating}
              >
                {deactivating ? "Saving..." : room?.isActive ? "Deactivate" : "Reactivate"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </div>
  )
}
