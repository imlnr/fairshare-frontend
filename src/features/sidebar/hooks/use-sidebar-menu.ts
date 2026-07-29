import { useCallback, useEffect, useState } from "react"
import { useAuth } from "@/features/auth/context/auth-context"
import { sidebarApi } from "@/features/sidebar/api/sidebar-api"
import type { SidebarMenuResponse } from "@/features/sidebar/types"

export function useSidebarMenu() {
  const { refreshUser } = useAuth()
  const [data, setData] = useState<SidebarMenuResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const menu = await sidebarApi.getMine()
      setData(menu)
      // Keep frontend permissions in sync with backend (new seeds / role changes)
      void refreshUser()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sidebar")
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [refreshUser])

  useEffect(() => {
    void refetch()
  }, [refetch])

  return { data, loading, error, refetch }
}
