import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton"

import Logo from "@/components/shadcn-studio/logo"
import AuthBackgroundShape from "@/assets/svg/auth-background-shape"
import LoginForm from "@/components/shadcn-studio/blocks/login-page-01/login-form"

const Login = () => {
  const navigate = useNavigate()
  const [googleError, setGoogleError] = useState<string | null>(null)

  const handleSuccess = () => {
    navigate("/")
  }

  return (
    <div className="relative flex h-auto min-h-screen items-center justify-center overflow-x-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="absolute">
        <AuthBackgroundShape />
      </div>

      <Card className="z-1 w-full border-none shadow-md sm:max-w-lg">
        <CardHeader className="gap-6">
          <Logo className="gap-3" />

          <div>
            <CardTitle className="mb-1.5 text-2xl">Sign in to Spending Calc</CardTitle>
            <CardDescription className="text-base">
              Track spending and manage your finances.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            <LoginForm onSuccess={handleSuccess} />

            <div className="flex items-center gap-4">
              <Separator className="flex-1" />
              <p>or</p>
              <Separator className="flex-1" />
            </div>

            {googleError ? (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {googleError}
              </p>
            ) : null}

            <GoogleSignInButton
              onError={setGoogleError}
              onSuccess={handleSuccess}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Login
