import { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Loader2Icon } from "lucide-react"
import { useAuth } from "@/features/auth/context/auth-context"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"

export function GoogleAuthCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { loginWithGoogleCode } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    const code = searchParams.get("code")
    const oauthError = searchParams.get("error")

    if (oauthError) {
      setError("Google sign-in was cancelled or denied")
      return
    }

    if (!code) {
      setError("Missing Google authorization code")
      return
    }

    const redirectUri = `${window.location.origin}/auth/google/callback`

    void (async () => {
      try {
        await loginWithGoogleCode(code, redirectUri)
        toast.success("Signed in with Google")
        navigate("/dashboard", { replace: true })
      } catch (err) {
        const message = err instanceof Error ? err.message : "Google login failed"
        setError(message)
        toast.error(message)
      }
    })()
  }, [searchParams, loginWithGoogleCode, navigate, toast])

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md border-none shadow-md">
        <CardHeader>
          <CardTitle>Signing in to {siteConfig.appName}</CardTitle>
          <CardDescription>
            {error ? "Google sign-in failed" : "Finishing Google authentication…"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? (
            <>
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
              <Button className="w-full" render={<Link to="/login" />}>
                Back to login
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" />
              Please wait…
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
