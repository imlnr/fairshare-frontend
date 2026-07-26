import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider } from "@/features/auth/context/auth-context"
import { RoomsProvider } from "@/features/rooms/context/rooms-context"

type AppProvidersProps = {
  children: React.ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <TooltipProvider>
      <AuthProvider>
        <RoomsProvider>
          {children}
          <Toaster position="top-right" richColors closeButton expand />
        </RoomsProvider>
      </AuthProvider>
    </TooltipProvider>
  )
}
