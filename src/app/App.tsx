import { GoogleOAuthProvider } from "@react-oauth/google"
import { RouterProvider } from "react-router-dom"
import { AppProviders } from "@/app/providers"
import { router } from "@/app/router"
import { siteConfig } from "@/config/site"

export default function App() {
  if (!siteConfig.googleClientId) {
    return (
      <div className="flex min-h-svh items-center justify-center p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Missing VITE_GOOGLE_CLIENT_ID in your frontend environment.
        </p>
      </div>
    )
  }

  return (
    <GoogleOAuthProvider clientId={siteConfig.googleClientId}>
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </GoogleOAuthProvider>
  )
}
