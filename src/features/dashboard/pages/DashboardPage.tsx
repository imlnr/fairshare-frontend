import { useRbac } from "@/hooks/use-rbac"
import { useDashboard } from "@/features/dashboard/hooks/use-dashboard"
import { DashboardShell } from "@/features/dashboard/components/DashboardShell"
import { DashboardSkeleton } from "@/features/dashboard/components/DashboardSkeleton"
import { EmptyDashboard } from "@/features/dashboard/components/EmptyDashboard"
import { ManagerDashboardView } from "@/features/dashboard/components/manager/ManagerDashboard"
import { MemberDashboardView } from "@/features/dashboard/components/member/MemberDashboard"

export function DashboardPage() {
  const { user, isAdmin, isViewer, canManageRooms } = useRbac()
  const { data, loading, error, range, setRange, roomId, setRoomId, refetch } = useDashboard({
    range: "6m",
  })

  if (loading && !data) {
    return <DashboardSkeleton />
  }

  if (error && !data) {
    return (
      <DashboardShell
        title="Dashboard"
        subtitle="We couldn't load your insights."
        range={range}
        onRangeChange={setRange}
        rooms={[]}
        roomId={roomId}
        onRoomChange={setRoomId}
        showRetry
        onRetry={() => void refetch()}
      >
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-8 text-center text-sm text-destructive">
          {error}
        </div>
      </DashboardShell>
    )
  }

  if (!data || data.rooms.length === 0) {
    return (
      <DashboardShell
        title="Dashboard"
        subtitle={`Welcome back${user ? `, ${user.name}` : ""}.`}
        range={range}
        onRangeChange={setRange}
        rooms={[]}
        roomId={roomId}
        onRoomChange={setRoomId}
      >
        <EmptyDashboard canCreateRoom={canManageRooms || isAdmin} />
      </DashboardShell>
    )
  }

  const isManager = data.view === "manager"

  return (
    <DashboardShell
      title="Dashboard"
      subtitle={
        isManager
          ? "Financial and operational overview of your rooms."
          : isViewer
            ? "Read-only view of your shared expenses."
            : "Your personal spending and settlements."
      }
      range={range}
      onRangeChange={setRange}
      rooms={data.rooms}
      roomId={roomId}
      onRoomChange={setRoomId}
      showRetry={Boolean(error)}
      onRetry={() => void refetch()}
    >
      {isManager ? (
        <ManagerDashboardView data={data} />
      ) : (
        <MemberDashboardView data={data} readOnly={isViewer} />
      )}
    </DashboardShell>
  )
}
