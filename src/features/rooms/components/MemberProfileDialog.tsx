import { format } from "date-fns"
import type { ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { RoomMember } from "@/features/rooms/types"

type Props = {
  member: RoomMember | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function formatDate(value?: string) {
  if (!value) return "—"
  return format(new Date(value), "dd MMM yyyy, h:mm a")
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[140px_1fr] sm:items-start">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="text-sm font-medium">{value}</div>
    </div>
  )
}

export function MemberProfileDialog({ member, open, onOpenChange }: Props) {
  if (!member) return null

  const user = member.userId

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Member profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarImage src={user.image} alt={user.name} />
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <p className="text-lg font-semibold">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Badge variant={member.isActive ? "default" : "secondary"}>
                  {member.isActive ? "Active in room" : "Inactive in room"}
                </Badge>
                {user.roleId ? <Badge variant="outline">{user.roleId.name}</Badge> : null}
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-lg border bg-muted/20 p-4">
            <DetailRow label="User ID" value={<span className="font-mono text-xs">{user._id}</span>} />
            <DetailRow label="Account status" value={user.isActive === false ? "Disabled" : "Active"} />
            <DetailRow
              label="Email verified"
              value={user.isEmailVerified ? "Yes" : "No"}
            />
            <DetailRow
              label="Sign-in method"
              value={user.authProvider ? user.authProvider.replace("_", " ") : "local"}
            />
            <DetailRow label="Joined room" value={formatDate(member.joinedAt)} />
            <DetailRow label="Left room" value={formatDate(member.leftAt)} />
            <DetailRow label="Last login" value={formatDate(user.lastLoginAt)} />
            <DetailRow label="Account created" value={formatDate(user.createdAt)} />
            <DetailRow label="Member record ID" value={<span className="font-mono text-xs">{member._id}</span>} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
