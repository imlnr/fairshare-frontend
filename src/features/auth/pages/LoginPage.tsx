import { Navigate } from "react-router-dom"
import LoginPage01 from "@/components/shadcn-studio/blocks/login-page-01/login-page-01"
import { useAuth } from "@/features/auth/context/auth-context"

export function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Loading...
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <LoginPage01 />
}
