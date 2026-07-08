import { useState } from "react"
import { Link } from "react-router-dom"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import Logo from "@/components/shadcn-studio/logo"
import AuthBackgroundShape from "@/assets/svg/auth-background-shape"
import { joinRequestsApi } from "@/features/join-requests/api/join-requests-api"

export function JoinPage() {
  const toast = useToast()
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    message: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    try {
      setSubmitting(true)
      await joinRequestsApi.submit({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        organization: form.organization.trim() || undefined,
        message: form.message.trim(),
      })
      setSubmitted(true)
      toast.success("Request submitted")
    } catch (err) {
      toast.fromError(err, "Failed to submit request")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="absolute">
        <AuthBackgroundShape />
      </div>

      <Card className="z-1 w-full border-none shadow-md sm:max-w-xl">
        <CardHeader className="gap-6">
          <Logo className="gap-3" />
          <div>
            <CardTitle className="mb-1.5 text-2xl">Request Room Manager Access</CardTitle>
            <CardDescription className="text-base">
              Fill in your details. An admin will review your request and email login credentials if approved.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          {submitted ? (
            <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-4 text-sm">
              <p className="font-medium">Request submitted successfully</p>
              <p className="text-muted-foreground">
                We&apos;ll review your application and send your login password to{" "}
                <span className="text-foreground">{form.email}</span> once approved.
              </p>
              <Link
                to="/login"
                className="inline-flex h-9 w-full items-center justify-center rounded-lg border border-input bg-background px-4 text-sm font-medium hover:bg-muted"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="join-name">Full name *</Label>
                  <Input
                    id="join-name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="join-email">Email address *</Label>
                  <Input
                    id="join-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="join-phone">Phone</Label>
                  <Input
                    id="join-phone"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="join-org">Organization / Room name</Label>
                  <Input
                    id="join-org"
                    placeholder="e.g. Flat 4B, Office team"
                    value={form.organization}
                    onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="join-message">Why do you need a Room Manager account? *</Label>
                  <Textarea
                    id="join-message"
                    rows={4}
                    placeholder="Tell us about the room or group you want to manage..."
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit request"}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
                  Sign in
                </Link>
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
