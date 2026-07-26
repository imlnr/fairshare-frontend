import { Link } from "react-router-dom"
import { DoorOpen, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRbac } from "@/hooks/use-rbac"
import { useRooms } from "@/features/rooms/hooks/use-room"

export function DashboardPage() {
  const { user, roleKey, permissions, isRoomManager, canManageRooms } = useRbac()
  const { rooms, loading } = useRooms()

  return (
    <div className="flex min-h-[60vh] flex-1 flex-col gap-6 rounded-xl border border-dashed border-border bg-muted/20 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Welcome back{user ? `, ${user.name}` : ""}.
          {isRoomManager ? " Manage your rooms and shared expenses from here." : null}
        </p>
      </div>

      {isRoomManager && canManageRooms ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Your rooms</h2>
            <Button size="sm" render={<Link to="/rooms" />}>
              <Plus className="mr-2 h-4 w-4" />
              {rooms.length === 0 ? "Create room" : "Manage rooms"}
            </Button>
          </div>

          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-lg" />
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg border bg-background px-6 py-10 text-center">
              <DoorOpen className="h-8 w-8 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-medium">No rooms yet</p>
                <p className="text-sm text-muted-foreground">
                  Create a room to start adding expenses and inviting members.
                </p>
              </div>
              <Button render={<Link to="/rooms" />}>Go to My Rooms</Button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.slice(0, 6).map((room) => (
                <Link
                  key={room._id}
                  to={`/rooms/${room._id}`}
                  className="rounded-lg border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-muted/30"
                >
                  <p className="font-medium">{room.name}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {room.description || "Open room dashboard"}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {user ? (
        <div className="rounded-lg border border-border bg-background p-4 text-sm">
          <p>
            Role: <span className="font-medium">{user.role.name}</span>
            {roleKey ? <span className="text-muted-foreground"> ({roleKey})</span> : null}
          </p>
          <p className="mt-1 text-muted-foreground">Permissions loaded: {permissions.length}</p>
        </div>
      ) : null}
    </div>
  )
}
