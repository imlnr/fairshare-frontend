import { createBrowserRouter, Navigate } from "react-router-dom"
import { AppLayout } from "@/components/layout/AppLayout"
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute"
import { AuthorizedRoute } from "@/features/auth/components/AuthorizedRoute"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { LandingPage } from "@/features/landing/pages/LandingPage"
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage"
import { PlaceholderPage } from "@/features/shared/pages/PlaceholderPage"
import { RoomPage } from "@/features/rooms/pages/RoomPage"
import { AdminRoomsPage } from "@/features/rooms/pages/AdminRoomsPage"
import { MyRoomsPage } from "@/features/rooms/pages/MyRoomsPage"
import { JoinPage } from "@/features/join-requests/pages/JoinPage"
import { AdminJoinRequestsPage } from "@/features/join-requests/pages/AdminJoinRequestsPage"
import { PERMISSIONS } from "@/config/rbac"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/join",
    element: <JoinPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "dashboard",
            element: <DashboardPage />,
          },
          {
            path: "transactions",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.EXPENSES_READ}>
                <PlaceholderPage
                  title="Transactions"
                  description="Track income and expenses across rooms."
                />
              </AuthorizedRoute>
            ),
          },
          {
            path: "budgets",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.EXPENSES_READ}>
                <PlaceholderPage
                  title="Budgets"
                  description="Set category limits and monitor progress."
                />
              </AuthorizedRoute>
            ),
          },
          {
            path: "reports",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.REPORTS_READ}>
                <PlaceholderPage
                  title="Reports"
                  description="Visualize trends and spending patterns."
                />
              </AuthorizedRoute>
            ),
          },
          {
            path: "users",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.USERS_READ}>
                <PlaceholderPage
                  title="Users"
                  description="Manage users and room memberships."
                />
              </AuthorizedRoute>
            ),
          },
          {
            path: "roles",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.ROLES_READ}>
                <PlaceholderPage
                  title="Roles"
                  description="View roles and permissions."
                />
              </AuthorizedRoute>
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
            path: "rooms",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.ROOMS_CREATE}>
                <MyRoomsPage />
              </AuthorizedRoute>
            ),
          },
          {
            path: "rooms/:roomId",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.ROOMS_READ}>
                <RoomPage />
              </AuthorizedRoute>
            ),
          },
          {
            path: "rooms/:roomId/bills/:billId",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.BILLS_READ}>
                <RoomPage />
              </AuthorizedRoute>
            ),
          },
          {
            path: "admin/rooms",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.JOIN_REQUESTS_REVIEW}>
                <AdminRoomsPage />
              </AuthorizedRoute>
            ),
          },
          {
            path: "admin/join-requests",
            element: (
              <AuthorizedRoute permission={PERMISSIONS.JOIN_REQUESTS_READ}>
                <AdminJoinRequestsPage />
              </AuthorizedRoute>
            ),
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
