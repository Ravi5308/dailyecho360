import { useEffect, useState, type FormEvent } from 'react'
import { Link, Outlet, createFileRoute } from '@tanstack/react-router'
import {
  ExternalLink,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Plus,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

export const Route = createFileRoute('/admin')({
  head: () => ({
    meta: [
      { title: 'Newsroom | DailyEcho360' },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: AdminLayout,
})

const nav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/admin/articles', label: 'Articles', icon: Newspaper, exact: false },
  { to: '/admin/pages', label: 'Pages', icon: FileText, exact: false },
  { to: '/admin/media', label: 'Media library', icon: Images, exact: false },
] as const

type AdminUser = {
  id: number
  username: string
}

function LoginScreen({
  onLogin,
}: {
  onLogin: (username: string, password: string) => Promise<void>
}) {
  const [username, setUsername] = useState('admin')
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login')
  const [email, setEmail] = useState('')
  const [recoveryMessage, setRecoveryMessage] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')

    if (token) {
      setResetToken(token)
      setMode('reset')
    }
  }, [])
  async function handleForgotPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setRecoveryMessage('')
    setLoading(true)

    try {
      const response = await fetch('/api/forgot-password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to process your request.')
      }

      setRecoveryMessage(data.message)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password recovery failed.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setRecoveryMessage('')

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (newPassword.length < 12) {
      setError('Password must contain at least 12 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/reset-password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          token: resetToken,
          password: newPassword,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to reset your password.')
      }

      setRecoveryMessage(data.message)
      setNewPassword('')
      setConfirmPassword('')
      setResetToken('')
      setMode('login')
      window.history.replaceState({}, '', '/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.')
    } finally {
      setLoading(false)
    }
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await onLogin(username, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
    
  }
    if (mode === 'forgot') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/50 px-4">
        <div className="w-full max-w-md rounded-lg border bg-background p-8 shadow-sm">
          <h1 className="font-display text-3xl font-extrabold text-center">
            Forgot password?
          </h1>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Enter your administrator email address. If it is registered, we will send you a reset link.
          </p>

          <form onSubmit={handleForgotPassword} className="mt-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor="recovery-email" className="text-sm font-medium">
                Email address
              </label>
              <input
                id="recovery-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
            {recoveryMessage && (
              <p className="text-sm text-green-700">{recoveryMessage}</p>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Sending...' : 'Send reset link'}
            </Button>
          </form>

          <button
            type="button"
            className="mt-5 w-full text-center text-sm text-primary underline"
            onClick={() => {
              setMode('login')
              setError('')
              setRecoveryMessage('')
            }}
          >
            Back to sign in
          </button>
        </div>
      </div>
    )
  }

  if (mode === 'reset') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/50 px-4">
        <div className="w-full max-w-md rounded-lg border bg-background p-8 shadow-sm">
          <h1 className="font-display text-3xl font-extrabold text-center">
            Reset password
          </h1>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Choose a new password with at least 12 characters.
          </p>

          <form onSubmit={handleResetPassword} className="mt-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor="new-password" className="text-sm font-medium">
                New password
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirm-password" className="text-sm font-medium">
                Confirm new password
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Resetting...' : 'Reset password'}
            </Button>
          </form>
        </div>
      </div>
    )
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50 px-4">
      <div className="w-full max-w-md rounded-lg border bg-background p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-extrabold">
            DailyEcho360
          </h1>
          <p className="kicker mt-2 text-breaking">Newsroom CMS</p>
          <p className="mt-4 text-sm text-muted-foreground">
            Sign in to manage your news articles and content.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="username" className="text-sm font-medium">
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-breaking"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-breaking"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm">
          <button
            type="button"
            className="text-primary underline underline-offset-4"
            onClick={() => setMode('forgot')}
          >
            Forgot password?
          </button>
        </p>
      </div>
    </div>
  )
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="font-ui flex flex-col gap-1 text-sm">
      {nav.map(({ to, label, icon: Icon, exact }) => (
        <Link
          key={to}
          to={to}
          onClick={onNavigate}
          activeOptions={{ exact }}
          className="flex items-center gap-3 rounded-sm px-3 py-2 text-sidebar-foreground/70 transition-colors hover:bg-white/5 hover:text-sidebar-foreground motion-reduce:transition-none"
          activeProps={{
            className: 'bg-white/10 !text-sidebar-foreground font-semibold',
          }}
        >
          <Icon className="size-4" />
          {label}
        </Link>
      ))}
    </nav>
  )
}

function SidebarBody({
  onNavigate,
  onLogout,
  username,
}: {
  onNavigate?: () => void
  onLogout: () => void
  username: string
}) {
  return (
    <div className="flex h-full flex-col gap-8 p-5">
      <Link to="/admin" onClick={onNavigate} className="block">
        <span className="font-display block text-2xl font-extrabold">
          DailyEcho360
        </span>
        <span className="kicker text-breaking">Newsroom CMS</span>
      </Link>

      <Button
        asChild
        className="justify-start rounded-sm bg-breaking text-breaking-foreground hover:bg-breaking/90"
      >
        <Link
          to="/admin/articles/$id"
          params={{ id: 'new' }}
          onClick={onNavigate}
        >
          <Plus /> New article
        </Link>
      </Button>

      <NavLinks onNavigate={onNavigate} />

      <div className="font-ui mt-auto space-y-4 text-xs">
        <Link
          to="/"
          className="flex items-center gap-2 text-sidebar-foreground/70 hover:text-sidebar-foreground"
        >
          <ExternalLink className="size-3.5" /> View live site
        </Link>

        <div className="flex items-center gap-3 border-t border-white/10 pt-4">
          <span className="flex size-8 items-center justify-center rounded-full bg-white/15 font-bold uppercase">
            {username.slice(0, 2)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{username}</p>
            <p className="text-sidebar-foreground/60">Administrator</p>
          </div>
        </div>

        <Button
          variant="ghost"
          onClick={onLogout}
          className="w-full justify-start text-sidebar-foreground hover:bg-white/10 hover:text-sidebar-foreground"
        >
          <LogOut className="mr-2 size-4" />
          Logout
        </Button>
      </div>
    </div>
  )
}

function AdminLayout() {
  const [open, setOpen] = useState(false)
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [checking, setChecking] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true

    fetch('/api/session.php', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not verify your session')
        return response.json()
      })
      .then((data) => {
        if (active && data.authenticated) {
          setAdmin(data.admin)
        }
      })
      .catch(() => {
        if (active) {
          setAuthError('Unable to connect to the authentication server.')
        }
      })
      .finally(() => {
        if (active) setChecking(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleLogin(username: string, password: string) {
    const response = await fetch('/api/login.php', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Invalid username or password')
    }

    setAdmin(data.admin)
    setAuthError('')
  }

  async function handleLogout() {
    try {
      const response = await fetch('/api/logout.php', {
        method: 'POST',
        credentials: 'same-origin',
      })

      if (!response.ok) {
        throw new Error('Logout failed')
      }

      setAdmin(null)
    } catch {
      setAuthError('Unable to log out. Please try again.')
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Checking administrator session...
      </div>
    )
  }

  if (!admin) {
    return (
      <>
        <LoginScreen onLogin={handleLogin} />
        {authError && (
          <p role="alert" className="fixed bottom-4 left-4 right-4 text-center text-sm text-destructive">
            {authError}
          </p>
        )}
      </>
    )
  }

  return (
    <div className="font-ui min-h-screen bg-muted/50 lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 hidden h-screen bg-sidebar text-sidebar-foreground lg:block">
        <SidebarBody onLogout={handleLogout} username={admin.username} />
      </aside>

      <div className="min-w-0">
        <div className="flex items-center justify-between border-b bg-sidebar px-4 py-3 text-sidebar-foreground lg:hidden">
          <span className="font-display text-xl font-extrabold">
            DailyEcho360 <span className="kicker text-breaking">CMS</span>
          </span>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open newsroom menu"
                className="hover:bg-white/10 hover:text-sidebar-foreground"
              >
                <Menu />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-72 border-none bg-sidebar p-0 text-sidebar-foreground"
            >
              <SheetHeader className="sr-only">
                <SheetTitle>Newsroom menu</SheetTitle>
                <SheetDescription>Navigate the CMS</SheetDescription>
              </SheetHeader>

              <SidebarBody
                onNavigate={() => setOpen(false)}
                onLogout={handleLogout}
                username={admin.username}
              />
            </SheetContent>
          </Sheet>
        </div>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
