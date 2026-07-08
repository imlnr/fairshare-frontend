import { useCallback, useEffect, useRef, useState } from "react"
import { useGoogleOAuth } from "@react-oauth/google"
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
  const hiddenButtonRef = useRef<HTMLDivElement>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleCredential = useCallback(
    async (credential?: string) => {
      if (!credential) {
        const message = "Google did not return a valid credential"
        onError?.(message)
        toast.error(message)
        return
      }

      try {
        setIsSubmitting(true)
        await loginWithGoogle(credential)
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
    [loginWithGoogle, onError, onSuccess, toast]
  )

  useEffect(() => {
    if (!scriptLoadedSuccessfully || !hiddenButtonRef.current || !window.google) return

    window.google.accounts.id.initialize({
      client_id: siteConfig.googleClientId,
      callback: (response) => {
        void handleCredential(response.credential)
      },
      context: "signin",
      ux_mode: "popup",
      auto_select: false,
    })

    window.google.accounts.id.renderButton(hiddenButtonRef.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "signin_with",
      width: 320,
    })
  }, [scriptLoadedSuccessfully, handleCredential])

  const handleClick = () => {
    if (!scriptLoadedSuccessfully) {
      const message = "Google sign-in is still loading. Please try again."
      onError?.(message)
      toast.warning(message)
      return
    }

    const googleButton = hiddenButtonRef.current?.querySelector(
      'div[role="button"], button'
    ) as HTMLElement | null

    if (!googleButton) {
      const message = "Google sign-in is not ready. Please refresh and try again."
      onError?.(message)
      toast.error(message)
      return
    }

    googleButton.click()
  }

  return (
    <div className="relative w-full">
      <Button
        type="button"
        variant="outline"
        className="h-10 w-full gap-3 bg-background font-normal shadow-xs hover:bg-muted/50"
        onClick={handleClick}
        disabled={isSubmitting || !scriptLoadedSuccessfully}
      >
        {isSubmitting ? (
          <Loader2Icon className="size-4 animate-spin" />
        ) : (
          <GoogleIcon className="size-4" />
        )}
        <span>{isSubmitting ? "Signing in..." : "Continue with Google"}</span>
      </Button>

      <div
        ref={hiddenButtonRef}
        className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
        aria-hidden
      />
    </div>
  )
}
