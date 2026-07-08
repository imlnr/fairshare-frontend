import { createBrowserRouter, Navigate } from "react-router-dom"
import { AppLayout } from "@/components/layout/AppLayout"
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage"
import { PlaceholderPage } from "@/features/shared/pages/PlaceholderPage"
import { RoomPage } from "@/features/rooms/pages/RoomPage"
import { AdminRoomsPage } from "@/features/rooms/pages/AdminRoomsPage"

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: "transactions",
            element: (
              <PlaceholderPage
                title="Transactions"
                description="Track income and expenses across rooms."
              />
            ),
          },
          {
            path: "budgets",
            element: (
              <PlaceholderPage
                title="Budgets"
                description="Set category limits and monitor progress."
              />
            ),
          },
          {
            path: "reports",
            element: (
              <PlaceholderPage
                title="Reports"
                description="Visualize trends and spending patterns."
              />
            ),
          },
          {
            path: "users",
            element: (
              <PlaceholderPage
                title="Users"
                description="Manage users and room memberships."
              />
            ),
          },
          {
            path: "roles",
            element: (
              <PlaceholderPage
                title="Roles"
                description="View roles and permissions."
              />
            ),
          },
          {
            path: "settings",
            element: (
              <PlaceholderPage
                title="Settings"
                description="Manage profile, preferences, and integrations."
              />
            ),
          },
          {
            path: "rooms/:roomId",
            element: <RoomPage />,
          },
          {
            path: "rooms/:roomId/bills/:billId",
            element: <RoomPage />,
          },
          {
            path: "admin/rooms",
            element: <AdminRoomsPage />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
])
