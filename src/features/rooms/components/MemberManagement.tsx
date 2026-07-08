import { useState } from "react"
import { format } from "date-fns"
import { MoreHorizontal, UserPlus, Users } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MemberProfileDialog } from "@/features/rooms/components/MemberProfileDialog"
import type { AddMemberResult, RoomMember } from "@/features/rooms/types"

type Props = {
  members: RoomMember[]
  onAdd: (input: { email: string; name: string }) => Promise<AddMemberResult>
  onToggleStatus: (memberId: string, isActive: boolean) => Promise<void>
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export function MemberManagement({ members, onAdd, onToggleStatus }: Props) {
  const toast = useToast()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [adding, setAdding] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [profileMember, setProfileMember] = useState<RoomMember | null>(null)

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    try {
      setAdding(true)
      const result = await onAdd({ name: name.trim(), email: email.trim() })
      setName("")
      setEmail("")
      if (result.emailSent) {
        toast.success("Invite sent. Login credentials were emailed to the new roommate.")
      } else {
        toast.success("Existing user added to this room.")
      }
    } catch (err) {
      toast.fromError(err, "Failed to add member")
    } finally {
      setAdding(false)
    }
  }

  async function handleToggle(member: RoomMember, nextActive: boolean) {
    try {
      setTogglingId(member._id)
      await onToggleStatus(member._id, nextActive)
      toast.success(nextActive ? "Member activated" : "Member deactivated")
    } catch (err) {
      toast.fromError(err, "Failed to update member status")
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="rounded-lg border bg-card p-4">
        <div className="mb-4 space-y-1">
          <h3 className="text-sm font-medium">Invite roommate</h3>
          <p className="text-xs text-muted-foreground">
            New users receive login credentials by email using the backend email template.
            Existing users are added without a new email.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="member-name">Name</Label>
            <Input
              id="member-name"
              placeholder="Roommate name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="member-email">Email</Label>
            <Input
              id="member-email"
              type="email"
              placeholder="roommate@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={adding || !name.trim() || !email.trim()}>
              <UserPlus className="mr-2 h-4 w-4" />
              {adding ? "Inviting..." : "Invite roommate"}
            </Button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">Roommates ({members.length})</h3>
          <p className="text-xs text-muted-foreground">Room manager is not listed here</p>
        </div>

        {members.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center">
            <Users className="h-8 w-8 text-muted-foreground" />
            <div className="space-y-1">
              <p className="text-sm font-medium">No roommates yet</p>
              <p className="text-sm text-muted-foreground">
                Invited members will appear here with their account and room membership details.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {members.map((member) => {
              const user = member.userId
              const isToggling = togglingId === member._id

              return (
                <div
                  key={member._id}
                  className="flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <Avatar className="h-11 w-11">
                      <AvatarImage src={user.image} alt={user.name} />
                      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{user.name}</p>
                        {user.roleId ? (
                          <Badge variant="outline" className="text-xs">
                            {user.roleId.name}
                          </Badge>
                        ) : null}
                        <Badge variant={member.isActive ? "default" : "secondary"}>
                          {member.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span>Joined {format(new Date(member.joinedAt), "dd MMM yyyy")}</span>
                        {member.leftAt ? (
                          <span>Left {format(new Date(member.leftAt), "dd MMM yyyy")}</span>
                        ) : null}
                        {user.lastLoginAt ? (
                          <span>
                            Last login {format(new Date(user.lastLoginAt), "dd MMM yyyy")}
                          </span>
                        ) : (
                          <span>Never logged in</span>
                        )}
                        <span>
                          {user.isEmailVerified ? "Email verified" : "Email not verified"}
                        </span>
                        <span className="capitalize">
                          {user.authProvider?.replace("_", " ") ?? "local"} account
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="flex items-center gap-2">
                      <Switch
                        id={`member-active-${member._id}`}
                        checked={member.isActive}
                        disabled={isToggling}
                        onCheckedChange={(checked) => void handleToggle(member, checked)}
                      />
                      <Label
                        htmlFor={`member-active-${member._id}`}
                        className="text-xs text-muted-foreground"
                      >
                        {member.isActive ? "Active" : "Inactive"}
                      </Label>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Member actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setProfileMember(member)}>
                          View profile
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <MemberProfileDialog
        member={profileMember}
        open={Boolean(profileMember)}
        onOpenChange={(open) => {
          if (!open) setProfileMember(null)
        }}
      />
    </div>
  )
}
