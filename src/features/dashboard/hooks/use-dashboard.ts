import { useCallback, useEffect, useState } from "react"
import { dashboardApi } from "@/features/dashboard/api/dashboard-api"
import type {
  DashboardQuery,
  DashboardRange,
  DashboardResponse,
} from "@/features/dashboard/types"

export function useDashboard(initial: DashboardQuery = { range: "6m" }) {
  const [range, setRange] = useState<DashboardRange>(initial.range ?? "6m")
  const [roomId, setRoomId] = useState<string | undefined>(initial.roomId)
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await dashboardApi.get({ range, roomId })
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard")
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [range, roomId])

  useEffect(() => {
    void refetch()
  }, [refetch])

  return {
    data,
    loading,
    error,
    range,
    setRange,
    roomId,
    setRoomId: (id: string | undefined) => setRoomId(id || undefined),
    refetch,
  }
}
