import { useState } from "react"
import { UserPlus, UserMinus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import type { RoomMember } from "@/features/rooms/types"

type Props = {
  roomId: string
  members: RoomMember[]
  onAdd: (userId: string) => Promise<void>
  onDeactivate: (memberId: string) => Promise<void>
}

export function MemberManagement({ members, onAdd, onDeactivate }: Props) {
  const [newUserId, setNewUserId] = useState("")
  const [adding, setAdding] = useState(false)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!newUserId.trim()) return
    try {
      setAdding(true)
      await onAdd(newUserId.trim())
      setNewUserId("")
      toast.success("Member added")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add member")
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="flex gap-2">
        <div className="flex-1 space-y-1">
          <Label htmlFor="new-member-id">Add Member by User ID</Label>
          <Input
            id="new-member-id"
            placeholder="MongoDB ObjectId"
            value={newUserId}
            onChange={(e) => setNewUserId(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={adding || !newUserId.trim()} className="mt-6">
          <UserPlus className="mr-2 h-4 w-4" />
          Add
        </Button>
      </form>

      <div className="space-y-2">
        {members.map((m) => (
          <div
            key={m._id}
            className="flex items-center justify-between rounded-lg border px-3 py-2"
          >
            <div>
              <p className="text-sm font-medium">{m.userId.name}</p>
              <p className="text-xs text-muted-foreground">{m.userId.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={m.isActive ? "default" : "secondary"}>
                {m.isActive ? "Active" : "Inactive"}
              </Badge>
              {m.isActive && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  onClick={() => onDeactivate(m._id)}
                >
                  <UserMinus className="h-3.5 w-3.5" />
                  <span className="sr-only">Remove</span>
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
