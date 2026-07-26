import { useCallback, useEffect, useRef, useState } from "react"
import { GoogleLogin, useGoogleOAuth, type CredentialResponse } from "@react-oauth/google"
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
  const containerRef = useRef<HTMLDivElement>(null)
  const [buttonWidth, setButtonWidth] = useState(320)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const node = containerRef.current
    if (!node) return

    const syncWidth = () => {
      setButtonWidth(Math.max(Math.floor(node.getBoundingClientRect().width), 240))
    }

    syncWidth()
    const observer = new ResizeObserver(syncWidth)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const handleCredential = useCallback(
    async (response: CredentialResponse) => {
      const credential = response.credential
      if (!credential) {
        const message = "Google did not return a valid credential"
        onError?.(message)
        toast.error(message)
        return
      }

      try {
        setIsSubmitting(true)
        onError?.("")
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

  if (!siteConfig.googleClientId) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        Google Client ID is missing. Set VITE_GOOGLE_CLIENT_ID in the frontend env.
      </p>
    )
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <Button
        type="button"
        variant="outline"
        className="pointer-events-none h-10 w-full gap-3 bg-background font-normal shadow-xs"
        tabIndex={-1}
        aria-hidden
        disabled={isSubmitting || !scriptLoadedSuccessfully}
      >
        {isSubmitting || !scriptLoadedSuccessfully ? (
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

      {/* Real GIS button sits on top — programmatic clicks on hidden buttons are blocked by Google */}
      {scriptLoadedSuccessfully && !isSubmitting ? (
        <div className="absolute inset-0 z-10 overflow-hidden opacity-[0.02] [&_div]:!h-full [&_div]:!w-full [&_iframe]:!h-full">
          <GoogleLogin
            onSuccess={(response) => {
              void handleCredential(response)
            }}
            onError={() => {
              const message = "Google sign-in was cancelled or failed"
              onError?.(message)
              toast.error(message)
            }}
            useOneTap={false}
            theme="outline"
            size="large"
            text="continue_with"
            shape="rectangular"
            width={String(buttonWidth)}
            containerProps={{
              className: "flex h-full w-full items-center justify-center",
            }}
          />
        </div>
      ) : null}
    </div>
  )
}
