import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { roomsApi } from "@/features/rooms/api/rooms-api"
import type { Room } from "@/features/rooms/types"
import { useAuth } from "@/features/auth/context/auth-context"

type RoomsContextValue = {
  rooms: Room[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

const RoomsContext = createContext<RoomsContextValue | null>(null)

export function RoomsProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    if (!isAuthenticated) {
      setRooms([])
      setLoading(false)
      setError(null)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const data = await roomsApi.list()
      setRooms(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load rooms")
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    void refetch()
  }, [refetch])

  const value = useMemo(
    () => ({ rooms, loading, error, refetch }),
    [rooms, loading, error, refetch]
  )

  return <RoomsContext.Provider value={value}>{children}</RoomsContext.Provider>
}

export function useRooms() {
  const context = useContext(RoomsContext)
  if (!context) {
    throw new Error("useRooms must be used within RoomsProvider")
  }
  return context
}
