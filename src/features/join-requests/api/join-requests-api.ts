import { axiosInstance } from "@/lib/axios-instance"

export type RoomManagerJoinRequest = {
  _id: string
  name: string
  email: string
  phone?: string
  organization?: string
  message: string
  status: "pending" | "approved" | "rejected"
  reviewedAt?: string
  adminNotes?: string
  createdAt: string
  updatedAt: string
}

export type SubmitJoinRequestInput = {
  name: string
  email: string
  phone?: string
  organization?: string
  message: string
}

export const joinRequestsApi = {
  submit: async (body: SubmitJoinRequestInput) => {
    const { data } = await axiosInstance.post<RoomManagerJoinRequest>(
      "/join/room-manager",
      body
    )
    return data
  },

  list: async (status?: string) => {
    const { data } = await axiosInstance.get<RoomManagerJoinRequest[]>("/join-requests", {
      params: status ? { status } : undefined,
    })
    return data
  },

  approve: async (id: string, adminNotes?: string) => {
    const { data } = await axiosInstance.post<{ request: RoomManagerJoinRequest; userId: string }>(
      `/join-requests/${id}/approve`,
      { adminNotes }
    )
    return data
  },

  reject: async (id: string, adminNotes?: string) => {
    const { data } = await axiosInstance.post<RoomManagerJoinRequest>(
      `/join-requests/${id}/reject`,
      { adminNotes }
    )
    return data
  },
}
