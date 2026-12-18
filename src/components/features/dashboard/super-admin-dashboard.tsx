import Link from "next/link"
import {
  Users,
  Trophy,
  Calendar,
  ShieldCheck,
  ArrowRight,
  Megaphone,
  Settings,
  ClipboardList,
  Activity,
  Plus,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip, type StatusVariant } from "@/components/ui/status-chip"
import { formatDate } from "@/lib/utils"
import type { SuperAdminDashboardData } from "@/lib/queries/dashboard"

const roleConfig: Record<string, { label: string; variant: StatusVariant }> = {
  STUDENT: { label: "Student", variant: "info" },
  ORGANIZER: { label: "Organizer", variant: "ready" },
  ADMIN: { label: "Admin", variant: "waiting" },
  SUPER_ADMIN: { label: "Super Admin", variant: "blocked" },
}

const tournamentStatusConfig: Record<string, { label: string; variant: StatusVariant }> = {
  DRAFT: { label: "Draft", variant: "muted" },
  REGISTRATION_OPEN: { label: "Registration Open", variant: "ready" },
  REGISTRATION_CLOSED: { label: "Registration Closed", variant: "waiting" },
  IN_PROGRESS: { label: "In Progress", variant: "info" },
  COMPLETED: { label: "Completed", variant: "muted" },
  CANCELLED: { label: "Cancelled", variant: "blocked" },
}

function initials(name: string | null, email: string) {
  return (name || email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function SuperAdminDashboard({ data }: { data: SuperAdminDashboardData }) {
  const { stats, roleCounts, recentUsers, recentTournaments, recentAnnouncements, user } = data

  const roleSummary = roleCounts
    .map((item) => `${item.count} ${(roleConfig[item.role]?.label || item.role).toLowerCase()}`)
    .join(" · ")

  const statCards = [
    {
      label: "Total Users",
      value: stats.users,
      hint: roleSummary || "No users yet",
      icon: Users,
      color: "info",
      href: "/dashboard/users",
    },
    {
      label: "Tournaments",
      value: stats.tournaments,
      hint: "Across all sports",
      icon: Trophy,
      color: "ready",
      href: "/dashboard/tournaments",
    },
    {
      label: "Teams",
      value: stats.teams,
      hint: "Registered teams",
      icon: ShieldCheck,
      color: "accent",
      href: "/dashboard/teams",
    },
    {
      label: "Matches",
      value: stats.matches,
      hint: `${stats.pendingRegistrations} pending registrations`,
      icon: Calendar,
      color: "warn",
      href: "/dashboard/matches",
    },
  ] as const

  const quickActions = [
    {
      title: "Manage Users",
      description: "View accounts and change roles",
      icon: ShieldCheck,
      href: "/dashboard/users",
      primary: true,
    },
    {
      title: "Create Tournament",
      description: "Set up a new competition",
      icon: Plus,
      href: "/dashboard/tournaments/new",
      primary: false,
    },
    {
      title: "Post Announcement",
      description: "Send a platform or event notice",
      icon: Megaphone,
      href: "/dashboard/announcements/new",
      primary: false,
    },
    {
      title: "System Settings",
      description: "Configure platform preferences",
      icon: Settings,
      href: "/dashboard/settings",
      primary: false,
    },
  ]

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Super Admin"
        title={`Platform Overview`}
        description={`Signed in as ${user.name || user.email || "Super Admin"}. Full control over users, tournaments, and platform settings.`}
        action={
          <Button asChild>
            <Link href="/dashboard/users">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Manage Users
            </Link>
          </Button>
        }
      />

      {/* Platform stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <Link key={card.label} href={card.href} className="group block">
            <Card className="h-full transition-all hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      {card.label}
                    </p>
                    <p className="mt-2 font-heading text-3xl font-bold text-[var(--text-primary)]">
                      {card.value}
                    </p>
                  </div>
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `var(--${card.color}-10)`,
                      color: `var(--${card.color})`,
                    }}
                  >
                    <card.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="truncate text-xs text-[var(--text-muted)]">{card.hint}</p>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Users + quick actions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-[var(--ready)]" aria-hidden="true" />
              Recent Users
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/users" className="flex items-center gap-1">
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {recentUsers.length === 0 ? (
              <div className="px-6 pb-6 text-center">
                <p className="text-sm text-[var(--text-muted)]">No users have signed up yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-y border-[var(--border)] bg-[var(--bgsunk)]">
                      <th className="px-6 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">User</th>
                      <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Role</th>
                      <th className="px-6 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {recentUsers.map((u) => {
                      const role = roleConfig[u.role] || { label: u.role, variant: "info" as StatusVariant }
                      return (
                        <tr key={u.id} className="hover:bg-[var(--bgsunk)]/60">
                          <td className="px-6 py-3">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bgsunk)] text-xs font-semibold text-[var(--text-secondary)]">
                                {initials(u.name, u.email)}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-[var(--text-primary)]">{u.name || "Unnamed user"}</p>
                                <p className="truncate text-xs text-[var(--text-muted)]">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <StatusChip variant={role.variant} size="sm">{role.label}</StatusChip>
                          </td>
                          <td className="px-6 py-3 text-right text-sm text-[var(--text-secondary)]">
                            {formatDate(u.createdAt)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-[var(--ready)]" aria-hidden="true" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                href={action.href}
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3 transition-colors hover:border-[var(--ready)] hover:bg-[var(--ready-10)]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--ready-10)] text-[var(--ready)]">
                  <action.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{action.title}</p>
                  <p className="truncate text-xs text-[var(--text-muted)]">{action.description}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Tournaments + announcements */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Trophy className="h-5 w-5 text-[var(--ready)]" aria-hidden="true" />
              Recent Tournaments
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/tournaments" className="flex items-center gap-1">
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTournaments.length === 0 && (
              <p className="py-4 text-center text-sm text-[var(--text-muted)]">No tournaments yet.</p>
            )}
            {recentTournaments.map((t) => {
              const status = tournamentStatusConfig[t.status] || { label: t.status, variant: "info" as StatusVariant }
              return (
                <div key={t.id} className="flex items-center gap-3 rounded-xl bg-[var(--bgsunk)] p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--ready-10)] text-[var(--ready)]">
                    <Trophy className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{t.name}</p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {t.sport.replace(/_/g, " ")} · {t.teamsCount}/{t.maxTeams} teams · {t.venue || "Venue TBD"}
                    </p>
                  </div>
                  <StatusChip variant={status.variant} size="sm">{status.label}</StatusChip>
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <ClipboardList className="h-5 w-5 text-[var(--info)]" aria-hidden="true" />
              Announcements
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/announcements" className="flex items-center gap-1">
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentAnnouncements.length === 0 && (
              <p className="py-4 text-center text-sm text-[var(--text-muted)]">No announcements yet.</p>
            )}
            {recentAnnouncements.map((item) => (
              <div key={item.id} className="flex items-start gap-3 rounded-xl p-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">{item.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{formatDate(item.date)}</p>
                </div>
                <StatusChip
                  variant={item.priority === "URGENT" ? "blocked" : item.priority === "HIGH" ? "waiting" : "info"}
                  size="sm"
                >
                  {item.priority}
                </StatusChip>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
