import { Link } from "react-router-dom"
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Receipt,
  Shield,
  Split,
  Users,
  Wallet,
} from "lucide-react"
import { useAuth } from "@/features/auth/context/auth-context"
import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Logo from "@/components/shadcn-studio/logo"
import { siteConfig } from "@/config/site"

const features = [
  {
    icon: Split,
    title: "Fair expense splitting",
    description:
      "Split rent, groceries, and utilities by who was present. No more awkward math in the group chat.",
  },
  {
    icon: Receipt,
    title: "Monthly bill generation",
    description:
      "Lock a period, carry forward pending balances, and generate clear bills for every roommate.",
  },
  {
    icon: Users,
    title: "Room manager controls",
    description:
      "Managers add expenses, invite members, record payments, and keep everyone aligned.",
  },
  {
    icon: Shield,
    title: "Role-based access",
    description:
      "Admins, room managers, and members each see only what they need — secure and organized.",
  },
]

const steps = [
  {
    step: "01",
    title: "Request manager access",
    description: "Apply to become a room manager. An admin reviews and approves your request.",
  },
  {
    step: "02",
    title: "Set up your room",
    description: "Create a room, invite roommates by email, and start logging shared expenses.",
  },
  {
    step: "03",
    title: "Generate & settle bills",
    description: "Generate monthly bills, track who owes what, and record payments as they come in.",
  },
]

function LandingNavbar() {
  const { isAuthenticated } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="transition-opacity hover:opacity-90">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#features" className="transition-colors hover:text-foreground">
            Features
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-foreground">
            How it works
          </a>
          <a href="#request-access" className="transition-colors hover:text-foreground">
            Request access
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <ModeToggle />
          {isAuthenticated ? (
            <Button render={<Link to="/dashboard" />}>Dashboard</Button>
          ) : (
            <>
              <Button variant="ghost" render={<Link to="/login" />}>
                Sign in
              </Button>
              <Button className="hidden sm:inline-flex" render={<Link to="/join" />}>
                Request access
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function LandingFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <Logo />
        <p className="text-sm text-muted-foreground">
          Split shared expenses fairly. Built for roommates, flats, and small groups.
        </p>
        <div className="flex gap-4 text-sm">
          <Link to="/login" className="text-muted-foreground hover:text-foreground">
            Sign in
          </Link>
          <Link to="/join" className="text-muted-foreground hover:text-foreground">
            Request room manager
          </Link>
        </div>
      </div>
    </footer>
  )
}

export function LandingPage() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <LandingNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,oklch(0.72_0.14_162/0.18),transparent)]" />
        <div className="pointer-events-none absolute -right-24 top-20 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 size-72 rounded-full bg-emerald-500/5 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div className="space-y-6">
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/5 text-primary"
            >
              Room expense splitting made simple
            </Badge>

            <div className="space-y-4">
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                Split bills fairly.
                <span className="block text-primary">Settle up with confidence.</span>
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                {siteConfig.appName} helps room managers track shared expenses, generate monthly
                bills, and keep every roommate on the same page — without spreadsheets.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="h-11 px-6" render={<Link to="/join" />}>
                Request room manager access
                <ArrowRight className="size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 px-6"
                render={<Link to="/login" />}
              >
                Sign in to your account
              </Button>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-primary" />
                Per-expense splitting
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-primary" />
                Monthly bill lock & carry-forward
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-primary" />
                Admin-approved managers
              </li>
            </ul>
          </div>

          <Card className="border-border/80 bg-card/80 shadow-xl backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">March bill preview</CardTitle>
                <Badge variant="secondary">Locked</Badge>
              </div>
              <CardDescription>Family Room · 4 members</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { name: "Alex", amount: "+₹1,240", status: "Payable", tone: "text-destructive" },
                { name: "Priya", amount: "-₹680", status: "Receivable", tone: "text-emerald-600 dark:text-emerald-400" },
                { name: "Rahul", amount: "+₹420", status: "Partial", tone: "text-amber-600 dark:text-amber-400" },
                { name: "Sneha", amount: "₹0", status: "Settled", tone: "text-muted-foreground" },
              ].map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/20 px-3 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium">{row.name}</p>
                    <p className="text-xs text-muted-foreground">{row.status}</p>
                  </div>
                  <p className={`text-sm font-semibold ${row.tone}`}>{row.amount}</p>
                </div>
              ))}
              <div className="rounded-lg bg-primary/10 px-3 py-2 text-xs text-primary">
                Bills auto-calculate shares, previous pending, and payments received.
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-medium text-primary">Features</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">
            Everything you need to manage shared living costs
          </h2>
          <p className="mt-3 text-muted-foreground">
            From daily expenses to end-of-month settlements, {siteConfig.appName} keeps the
            whole flow in one place.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <Card key={feature.title} className="border-border/80 bg-card/50">
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="size-5" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="border-y border-border bg-muted/20 py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-medium text-primary">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              From request to settled bills in three steps
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <div key={item.step} className="relative rounded-xl border border-border bg-background p-6">
                <p className="text-3xl font-bold text-primary/20">{item.step}</p>
                <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Request access CTA */}
      <section id="request-access" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <Card className="overflow-hidden border-primary/20 bg-[linear-gradient(135deg,oklch(0.52_0.14_162/0.08),oklch(0.99_0.002_286))]">
          <CardContent className="grid gap-8 p-8 lg:grid-cols-[1fr_auto] lg:items-center lg:p-10">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-primary">
                <Wallet className="size-5" />
                <span className="text-sm font-medium">Room manager access</span>
              </div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Want to manage a room?
              </h2>
              <p className="max-w-2xl text-muted-foreground">
                Submit a request to become a room manager. Once approved by an admin,
                you&apos;ll receive login credentials by email and can create your room,
                invite roommates, and start splitting expenses.
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <BarChart3 className="size-4 text-primary" />
                  No self-signup — admin approval keeps access controlled
                </li>
                <li className="flex items-center gap-2">
                  <Users className="size-4 text-primary" />
                  Invite roommates by email after you&apos;re approved
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Button size="lg" className="h-11" render={<Link to="/join" />}>
                Request room manager account
                <ArrowRight className="size-4" />
              </Button>
              <Button size="lg" variant="outline" className="h-11" render={<Link to="/login" />}>
                Already have an account? Sign in
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <LandingFooter />
    </div>
  )
}
