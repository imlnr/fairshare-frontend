import { Link } from "react-router-dom"
import { DoorOpen, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

type Props = {
  canCreateRoom?: boolean
}

export function EmptyDashboard({ canCreateRoom }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 px-6 py-16 text-center">
      <DoorOpen className="size-10 text-muted-foreground" />
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">No rooms yet</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          {canCreateRoom
            ? "Create a room to start tracking shared expenses and see insights here."
            : "Join a room to see your personal spending and settlements."}
        </p>
      </div>
      {canCreateRoom ? (
        <Button size="sm" render={<Link to="/rooms" />}>
          <Plus className="mr-2 size-4" />
          Create room
        </Button>
      ) : null}
    </div>
  )
}
