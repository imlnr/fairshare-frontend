import LogoSvg from "@/assets/svg/logo"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const Logo = ({ className }: { className?: string }) => {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoSvg className="size-8.5" />
      <span className="text-xl font-semibold">{siteConfig.appName}</span>
    </div>
  )
}

export default Logo
