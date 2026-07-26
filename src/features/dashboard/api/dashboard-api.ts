import { axiosInstance } from "@/lib/axios-instance"
import type { DashboardQuery, DashboardResponse } from "@/features/dashboard/types"

export const dashboardApi = {
  get: async (query: DashboardQuery = {}) => {
    const { data } = await axiosInstance.get<DashboardResponse>("/dashboard", {
      params: {
        range: query.range,
        roomId: query.roomId || undefined,
      },
    })
    return data
  },
}
