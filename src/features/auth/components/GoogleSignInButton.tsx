import { useState } from "react"
import { useGoogleLogin, useGoogleOAuth } from "@react-oauth/google"
import { Loader2Icon } from "lucide-react"
import { useAuth } from "@/features/auth/context/auth-context"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { GoogleIcon } from "@/components/icons/google-icon"
import { siteConfig } from "@/config/site"

type GoogleSignInButtonProps = {
  onError?: (message: string) => void
  onSuccess?: () => void
}

export function GoogleSignInButton({ onError, onSuccess }: GoogleSignInButtonProps) {
  const { loginWithGoogle } = useAuth()
  const toast = useToast()
  const { scriptLoadedSuccessfully } = useGoogleOAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const login = useGoogleLogin({
    flow: "implicit",
    scope: "openid email profile",
    onSuccess: async (tokenResponse) => {
      try {
        setIsSubmitting(true)
        onError?.("")
        await loginWithGoogle(tokenResponse.access_token)
        toast.success("Signed in with Google")
        onSuccess?.()
      } catch (error) {
        const message = error instanceof Error ? error.message : "Google login failed"
        onError?.(message)
        toast.error(message)
      } finally {
        setIsSubmitting(false)
      }
    },
    onError: () => {
      const message = "Google sign-in was cancelled or failed"
      onError?.(message)
      toast.error(message)
    },
    onNonOAuthError: (error) => {
      const message =
        error.type === "popup_failed_to_open"
          ? "Google popup was blocked. Allow popups for this site and try again."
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

  const isBusy = isSubmitting || !scriptLoadedSuccessfully

  return (
    <Button
      type="button"
      variant="outline"
      className="h-10 w-full gap-3 bg-background font-normal shadow-xs"
      disabled={isBusy}
      onClick={() => login()}
    >
      {isBusy ? (
        <Loader2Icon className="size-4 animate-spin" />
      ) : (
        <GoogleIcon className="size-4" />
      )}
      <span>
        {!scriptLoadedSuccessfully
          ? "Loading Google..."
          : isSubmitting
            ? "Signing in..."
            : "Continue with Google"}
      </span>
    </Button>
  )
}
