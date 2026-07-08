import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider } from "@/features/auth/context/auth-context"

type AppProvidersProps = {
  children: React.ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <TooltipProvider>
      <AuthProvider>{children}</AuthProvider>
    </TooltipProvider>
  )
}
