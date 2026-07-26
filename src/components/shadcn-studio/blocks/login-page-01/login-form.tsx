import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { EyeIcon, EyeOffIcon } from "lucide-react"

import { useAuth } from "@/features/auth/context/auth-context"
import { useToast } from "@/hooks/use-toast"
import { tokenStorage } from "@/lib/axios-instance"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type LoginFormProps = {
  onSuccess?: () => void
}

const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [isVisible, setIsVisible] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setRememberMe(tokenStorage.getRememberPreference())
  }, [])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      tokenStorage.setRememberPreference(rememberMe)
      await login(email.trim(), password)
      toast.success("Signed in successfully")
      if (onSuccess) {
        onSuccess()
      } else {
        navigate("/dashboard")
      }
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Login failed"
      setError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {error ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="grid gap-2">
        <Label htmlFor="userEmail">Email address</Label>
        <Input
          type="email"
          id="userEmail"
          name="email"
          autoComplete="email"
          placeholder="Enter your email address"
          className="h-10"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            autoComplete="current-password"
            type={isVisible ? "text" : "password"}
            placeholder="••••••••••••••••"
            className="h-10 pr-10"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setIsVisible((prevState) => !prevState)}
            className="absolute inset-y-0 right-0 h-full w-10 rounded-l-none text-muted-foreground hover:bg-transparent"
          >
            {isVisible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
            <span className="sr-only">{isVisible ? "Hide password" : "Show password"}</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Checkbox
            id="rememberMe"
            checked={rememberMe}
            onCheckedChange={(checked) => setRememberMe(checked)}
          />
          <Label htmlFor="rememberMe" className="cursor-pointer font-normal text-muted-foreground">
            Remember me
          </Label>
        </div>

        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-sm"
          onClick={() =>
            toast.info("Ask your room manager or admin to reset your password for now.")
          }
        >
          Forgot password?
        </Button>
      </div>

      <Button className="h-10 w-full" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>

      <p className="sr-only">
        <Link to="/join">Request access</Link>
      </p>
    </form>
  )
}

export default LoginForm
