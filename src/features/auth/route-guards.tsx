import { Navigate, Outlet, useLocation } from 'react-router'
import { ApiError } from '@/api/client'
import { useBranch, useLogout, useMe } from '@/api/hooks'
import type { UserRole } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ForbiddenPage } from '@/features/errors/forbidden-page'
import { AppShell } from '@/features/shell/app-shell'
import { useRealtimeConnection } from '@/ws/use-socket'

/** Where `ProtectedRoute` sent the user from, so login can send them back. */
export interface LoginRedirectState {
  from?: string
}

type Gate = ReturnType<typeof useGate>

function useGate() {
  const me = useMe()
  const user = me.data ?? null
  if (user) return { status: 'user', user } as const
  if (me.isPending) return { status: 'loading' } as const
  // Only a 401 means "not logged in"; network/5xx must not bounce the user to login.
  if (me.isError && !(me.error instanceof ApiError && me.error.status === 401)) {
    return { status: 'error', retry: () => void me.refetch() } as const
  }
  return { status: 'anonymous' } as const
}

function GateFallback({ gate }: { gate: Gate }) {
  if (gate.status === 'error') {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-sm text-muted-foreground">Không kết nối được máy chủ.</p>
        <Button className="min-h-11" onClick={gate.retry}>
          Thử lại
        </Button>
      </main>
    )
  }
  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <Skeleton className="h-12 w-40" />
    </main>
  )
}

/** Layout route: authenticated users with a usable password get the shell + realtime socket. */
export function ProtectedRoute() {
  const gate = useGate()
  const location = useLocation()
  const { mutate: logout } = useLogout()
  const ready = gate.status === 'user' && !gate.user.mustChangePassword
  const isAdmin = gate.status === 'user' && gate.user.role === 'admin'
  const branch = useBranch()
  useRealtimeConnection(ready)

  if (gate.status === 'loading' || gate.status === 'error') return <GateFallback gate={gate} />
  if (gate.status === 'anonymous') {
    const state: LoginRedirectState = { from: location.pathname + location.search }
    return <Navigate to="/login" replace state={state} />
  }
  if (gate.user.mustChangePassword) return <Navigate to="/change-password" replace />

  // Only the admin can set the shop up; a failed branch fetch must not lock the admin out.
  if (isAdmin && branch.isPending) return <GateFallback gate={gate} />
  if (isAdmin && branch.data && !branch.data.setupCompleted) return <Navigate to="/setup" replace />

  return <AppShell userName={gate.user.name} role={gate.user.role} onLogout={() => logout()} />
}

/**
 * Layout route inside `ProtectedRoute`: only these roles get the page, others see
 * "forbidden" within the shell. This is UX only; the backend enforces access.
 */
export function RoleRoute({ roles }: { roles: UserRole[] }) {
  const { data: user } = useMe()
  if (!user || !roles.includes(user.role)) return <ForbiddenPage />
  return <Outlet />
}

/** Only for logged-out visitors (login); logged-in users go back where they came from. */
export function GuestOnlyRoute() {
  const gate = useGate()
  const location = useLocation()

  if (gate.status === 'loading' || gate.status === 'error') return <GateFallback gate={gate} />
  if (gate.status === 'user') {
    const from = (location.state as LoginRedirectState | null)?.from
    return <Navigate to={gate.user.mustChangePassword ? '/change-password' : (from ?? '/')} replace />
  }
  return <Outlet />
}

/** First-setup page: admin only, and only until the shop is set up. */
export function SetupRoute() {
  const gate = useGate()
  const branch = useBranch()

  if (gate.status === 'loading' || gate.status === 'error') return <GateFallback gate={gate} />
  if (gate.status === 'anonymous') return <Navigate to="/login" replace />
  if (gate.user.mustChangePassword) return <Navigate to="/change-password" replace />
  if (gate.user.role !== 'admin') return <Navigate to="/" replace />
  if (branch.isPending) return <GateFallback gate={gate} />
  if (branch.data?.setupCompleted) return <Navigate to="/" replace />
  return <Outlet />
}

/** Only while the account is flagged `mustChangePassword`. */
export function PasswordChangeRoute() {
  const gate = useGate()

  if (gate.status === 'loading' || gate.status === 'error') return <GateFallback gate={gate} />
  if (gate.status === 'anonymous') return <Navigate to="/login" replace />
  if (!gate.user.mustChangePassword) return <Navigate to="/" replace />
  return <Outlet />
}
