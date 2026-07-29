import { axiosInstance } from "@/lib/axios-instance"

export type RbacRole = {
  id: string
  key: string
  name: string
  description?: string
  permissionIds: string[]
}

export type RbacPermission = {
  id: string
  key: string
  resource: string
  action: string
  description?: string
}

export type RbacMatrix = {
  roles: RbacRole[]
  permissions: RbacPermission[]
}

export const rbacApi = {
  getMatrix: async () => {
    const { data } = await axiosInstance.get<RbacMatrix>("/rbac/matrix")
    return data
  },

  setRolePermissions: async (roleId: string, permissionIds: string[]) => {
    const { data } = await axiosInstance.put<{
      id: string
      key: string
      name: string
      permissionIds: string[]
      permissions: string[]
    }>(`/rbac/roles/${roleId}/permissions`, { permissionIds })
    return data
  },
}
