import { axiosInstance } from "@/lib/axios-instance"
import type {
  CreateSidebarItemPayload,
  SidebarMenuItem,
  SidebarMenuResponse,
  UpdateSidebarItemPayload,
} from "@/features/sidebar/types"

export const sidebarApi = {
  getMine: async () => {
    const { data } = await axiosInstance.get<SidebarMenuResponse>("/sidebar/me")
    return data
  },

  list: async () => {
    const { data } = await axiosInstance.get<SidebarMenuItem[]>("/sidebar")
    return data
  },

  create: async (payload: CreateSidebarItemPayload) => {
    const { data } = await axiosInstance.post<SidebarMenuItem>("/sidebar", payload)
    return data
  },

  update: async (id: string, payload: UpdateSidebarItemPayload) => {
    const { data } = await axiosInstance.patch<SidebarMenuItem>(`/sidebar/${id}`, payload)
    return data
  },

  remove: async (id: string) => {
    const { data } = await axiosInstance.delete<{ id: string; deleted?: boolean }>(
      `/sidebar/${id}`
    )
    return data
  },

  reorder: async (items: Array<{ id: string; sortOrder: number }>) => {
    const { data } = await axiosInstance.patch<SidebarMenuItem[]>("/sidebar/reorder", { items })
    return data
  },
}
