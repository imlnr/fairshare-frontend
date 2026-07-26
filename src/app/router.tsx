import { Suspense, lazy } from "react"
import { createBrowserRouter, Navigate, useParams } from "react-router-dom"
import { AppLayout } from "@/components/layout/AppLayout"
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute"
import { AuthorizedRoute } from "@/features/auth/components/AuthorizedRoute"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { LandingPage } from "@/features/landing/pages/LandingPage"
import { Skeleton } from "@/components/ui/skeleton"
import { PERMISSIONS } from "@/config/rbac"

const DashboardPage = lazy(() =>
  import("@/features/dashboard/pages/DashboardPage").then((m) => ({ default: m.DashboardPage }))
)
const PlaceholderPage = lazy(() =>
  import("@/features/shared/pages/PlaceholderPage").then((m) => ({ default: m.PlaceholderPage }))
)
const RoomLayout = lazy(() =>
  import("@/features/rooms/pages/RoomLayout").then((m) => ({ default: m.RoomLayout }))
)
const RoomExpensesPage = lazy(() =>
  import("@/features/rooms/pages/RoomExpensesPage").then((m) => ({
    default: m.RoomExpensesPage,
  }))
)
const RoomBillsPage = lazy(() =>
  import("@/features/rooms/pages/RoomBillsPage").then((m) => ({ default: m.RoomBillsPage }))
)
const RoomMembersPage = lazy(() =>
  import("@/features/rooms/pages/RoomMembersPage").then((m) => ({
    default: m.RoomMembersPage,
  }))
)
const AdminRoomsPage = lazy(() =>
  import("@/features/rooms/pages/AdminRoomsPage").then((m) => ({ default: m.AdminRoomsPage }))
)
const MyRoomsPage = lazy(() =>
  import("@/features/rooms/pages/MyRoomsPage").then((m) => ({ default: m.MyRoomsPage }))
)
const JoinPage = lazy(() =>
  import("@/features/join-requests/pages/JoinPage").then((m) => ({ default: m.JoinPage }))
)
const AdminJoinRequestsPage = lazy(() =>
  import("@/features/join-requests/pages/AdminJoinRequestsPage").then((m) => ({
    default: m.AdminJoinRequestsPage,
  }))
)

function RouteFallback() {
  return (
    <div className="space-y-3 p-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-72" />
      <Skeleton className="h-40 w-full" />
    </div>
  )
}

function LazyPage({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>
}

function BillIdRedirect() {
  const { roomId, billId } = useParams<{ roomId: string; billId: string }>()
  return <Navigate to={`/rooms/${roomId}/bills?bill=${billId}`} replace />
}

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
    element: (
      <LazyPage>
        <JoinPage />
      </LazyPage>
    ),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "dashboard",
            element: (
              <LazyPage>
                <DashboardPage />
              </LazyPage>
            ),
          },
          {
            path: "transactions",
            element: (
              <LazyPage>
                <AuthorizedRoute permission={PERMISSIONS.EXPENSES_READ}>
                  <PlaceholderPage
                    title="Transactions"
                    description="Track income and expenses across rooms."
                  />
                </AuthorizedRoute>
              </LazyPage>
            ),
          },
          {
            path: "budgets",
            element: (
              <LazyPage>
                <AuthorizedRoute permission={PERMISSIONS.EXPENSES_READ}>
                  <PlaceholderPage
                    title="Budgets"
                    description="Set category limits and monitor progress."
                  />
                </AuthorizedRoute>
              </LazyPage>
            ),
          },
          {
            path: "reports",
            element: (
              <LazyPage>
                <AuthorizedRoute permission={PERMISSIONS.REPORTS_READ}>
                  <PlaceholderPage
                    title="Reports"
                    description="Visualize trends and spending patterns."
                  />
                </AuthorizedRoute>
              </LazyPage>
            ),
          },
          {
            path: "users",
            element: (
              <LazyPage>
                <AuthorizedRoute permission={PERMISSIONS.USERS_READ}>
                  <PlaceholderPage
                    title="Users"
                    description="Manage users and room memberships."
                  />
                </AuthorizedRoute>
              </LazyPage>
            ),
          },
          {
            path: "roles",
            element: (
              <LazyPage>
                <AuthorizedRoute permission={PERMISSIONS.ROLES_READ}>
                  <PlaceholderPage title="Roles" description="View roles and permissions." />
                </AuthorizedRoute>
              </LazyPage>
            ),
          },
          {
            path: "settings",
            element: (
              <LazyPage>
                <PlaceholderPage
                  title="Settings"
                  description="Manage profile, preferences, and integrations."
                />
              </LazyPage>
            ),
          },
          {
            path: "rooms",
            element: (
              <LazyPage>
                <AuthorizedRoute permission={PERMISSIONS.ROOMS_CREATE}>
                  <MyRoomsPage />
                </AuthorizedRoute>
              </LazyPage>
            ),
          },
          {
            path: "rooms/:roomId",
            element: (
              <LazyPage>
                <AuthorizedRoute permission={PERMISSIONS.ROOMS_READ}>
                  <RoomLayout />
                </AuthorizedRoute>
              </LazyPage>
            ),
            children: [
              { index: true, element: <Navigate to="expenses" replace /> },
              {
                path: "expenses",
                element: (
                  <LazyPage>
                    <RoomExpensesPage />
                  </LazyPage>
                ),
              },
              {
                path: "bills",
                element: (
                  <LazyPage>
                    <AuthorizedRoute permission={PERMISSIONS.BILLS_READ}>
                      <RoomBillsPage />
                    </AuthorizedRoute>
                  </LazyPage>
                ),
              },
              {
                path: "members",
                element: (
                  <LazyPage>
                    <RoomMembersPage />
                  </LazyPage>
                ),
              },
              {
                path: "bills/:billId",
                element: <BillIdRedirect />,
              },
            ],
          },
          {
            path: "admin/rooms",
            element: (
              <LazyPage>
                <AuthorizedRoute permission={PERMISSIONS.JOIN_REQUESTS_REVIEW}>
                  <AdminRoomsPage />
                </AuthorizedRoute>
              </LazyPage>
            ),
          },
          {
            path: "admin/join-requests",
            element: (
              <LazyPage>
                <AuthorizedRoute permission={PERMISSIONS.JOIN_REQUESTS_READ}>
                  <AdminJoinRequestsPage />
                </AuthorizedRoute>
              </LazyPage>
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
