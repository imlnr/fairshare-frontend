import { useMemo, useState } from "react"
import { useGoogleLogin, useGoogleOAuth } from "@react-oauth/google"
import { Loader2Icon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { GoogleIcon } from "@/components/icons/google-icon"
import { siteConfig } from "@/config/site"

type GoogleSignInButtonProps = {
  onError?: (message: string) => void
}

/** Same-tab redirect avoids popup blockers on deployed hosts (Vercel, etc.). */
function googleRedirectUri() {
  return `${window.location.origin}/auth/google/callback`
}

export function GoogleSignInButton({ onError }: GoogleSignInButtonProps) {
  const toast = useToast()
  const { scriptLoadedSuccessfully } = useGoogleOAuth()
  const [isStarting, setIsStarting] = useState(false)
  const redirectUri = useMemo(() => googleRedirectUri(), [])

  const login = useGoogleLogin({
    flow: "auth-code",
    ux_mode: "redirect",
    redirect_uri: redirectUri,
    scope: "openid email profile",
    onError: () => {
      setIsStarting(false)
      const message = "Google sign-in was cancelled or failed"
      onError?.(message)
      toast.error(message)
    },
    onNonOAuthError: (error) => {
      setIsStarting(false)
      const message =
        error.type === "popup_failed_to_open"
          ? "Google sign-in could not start. Try again or check your browser settings."
          : error.type === "popup_closed"
            ? "Google sign-in was cancelled"
            : "Google sign-in was cancelled or failed"
      onError?.(message)
      toast.error(message)
    },
  })

  if (!siteConfig.googleClientId) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        Google Client ID is missing. Set VITE_GOOGLE_CLIENT_ID in the frontend env.
      </p>
    )
  }

  const isBusy = isStarting || !scriptLoadedSuccessfully

  return (
    <Button
      type="button"
      variant="outline"
      className="h-10 w-full gap-3 bg-background font-normal shadow-xs"
      disabled={isBusy}
      onClick={() => {
        setIsStarting(true)
        onError?.("")
        login()
      }}
    >
      {isBusy ? (
        <Loader2Icon className="size-4 animate-spin" />
      ) : (
        <GoogleIcon className="size-4" />
      )}
      <span>
        {!scriptLoadedSuccessfully
          ? "Loading Google..."
          : isStarting
            ? "Redirecting to Google..."
            : "Continue with Google"}
      </span>
    </Button>
  )
}
