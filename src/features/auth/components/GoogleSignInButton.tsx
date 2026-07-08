import { GoogleLogin, type CredentialResponse } from "@react-oauth/google"
import { useAuth } from "@/features/auth/context/auth-context"

type GoogleSignInButtonProps = {
  onError?: (message: string) => void
  onSuccess?: () => void
}

export function GoogleSignInButton({ onError, onSuccess }: GoogleSignInButtonProps) {
  const { loginWithGoogle } = useAuth()

  const handleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) {
      onError?.("Google did not return a valid credential")
      return
    }

    try {
      await loginWithGoogle(response.credential)
      onSuccess?.()
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "Google login failed")
    }
  }

  return (
    <div className="flex w-full justify-center [&>div]:w-full [&_iframe]:!w-full">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => onError?.("Google sign-in was cancelled or failed")}
        useOneTap={false}
        theme="outline"
        size="large"
        width="100%"
        text="signin_with"
        shape="rectangular"
      />
    </div>
  )
}
