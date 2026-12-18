import Link from "next/link"
import {
  Trophy,
  Users,
  Calendar,
  ClipboardList,
  ArrowRight,
  Activity,
  TrendingUp,
  Plus,
  Megaphone,
  BarChart3,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip } from "@/components/ui/status-chip"
import { formatDate } from "@/lib/utils"
import type { DashboardData } from "@/lib/queries/dashboard"

const roleLabels: Record<string, string> = {
  STUDENT: "Student",
  ORGANIZER: "Organizer",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super Admin",
}

export function UserDashboard({ data }: { data: DashboardData }) {
  const { user, stats, upcomingMatches, recentAnnouncements } = data
  const userName = user.name || "Athlete"
  const userRole = user.role
  const isOrganizerPlus = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(userRole)

  const quickActions = isOrganizerPlus
    ? [
        {
          title: "Create Tournament",
          description: "Set up a new competition and open registration",
          icon: Plus,
          href: "/dashboard/tournaments/new",
          primary: true,
        },
        {
          title: "Review Registrations",
          description: "Approve or reject team applications",
          icon: ClipboardList,
          href: "/dashboard/registrations",
          primary: false,
        },
        {
          title: "Schedule a Match",
          description: "Add fixtures and assign venues",
          icon: Calendar,
          href: "/dashboard/matches/new",
          primary: false,
        },
        {
          title: "Publish Results",
          description: "Record scores and update standings",
          icon: BarChart3,
          href: "/dashboard/results/new",
          primary: false,
        },
      ]
    : [
        {
          title: "Join a Tournament",
          description: "Browse and register for upcoming tournaments",
          icon: Trophy,
          href: "/dashboard/tournaments",
          primary: true,
        },
        {
          title: "Create a Team",
          description: "Build your roster and invite teammates",
          icon: Users,
          href: "/dashboard/teams/new",
          primary: false,
        },
        {
          title: "View Schedule",
          description: "Check upcoming matches and fixtures",
          icon: Calendar,
          href: "/dashboard/matches",
          primary: false,
        },
        {
          title: "My Profile",
          description: "Update your info and preferences",
          icon: Activity,
          href: "/dashboard/profile",
          primary: false,
        },
      ]

  const statCards = [
    {
      label: isOrganizerPlus ? "My Teams" : "My Teams",
      value: stats.myTeams,
      hint: "Member of teams",
      icon: Users,
      color: "info",
      href: "/dashboard/teams",
    },
    {
      label: "Registrations",
      value: stats.myRegistrations,
      hint: `${stats.pendingRegistrations} pending review`,
      icon: ClipboardList,
      color: "warn",
      href: "/dashboard/registrations",
    },
    {
      label: "Active Matches",
      value: stats.activeMatches,
      hint: "Scheduled / Live",
      icon: Calendar,
      color: "accent",
      href: "/dashboard/matches",
    },
    {
      label: "Tournaments",
      value: stats.myTournaments,
      hint: "Associated tournaments",
      icon: Trophy,
      color: "ready",
      href: "/dashboard/tournaments",
    },
  ] as const

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={roleLabels[userRole] || "Member"}
        title={`Welcome back, ${userName}`}
        description={`Your ${(roleLabels[userRole] || "member").toLowerCase()} dashboard overview`}
      />

      {/* Stats */}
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

      {/* Quick actions + side panels */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-[var(--ready)]" aria-hidden="true" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  href={action.href}
                  className={
                    action.primary
                      ? "flex items-start gap-3 rounded-xl bg-[var(--ready)] p-4 text-white transition-colors hover:bg-[var(--ready-hover)]"
                      : "flex items-start gap-3 rounded-xl border border-[var(--border)] p-4 transition-colors hover:border-[var(--ready)] hover:bg-[var(--ready-10)]"
                  }
                >
                  <div
                    className={
                      action.primary
                        ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white"
                        : "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--ready-10)] text-[var(--ready)]"
                    }
                  >
                    <action.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className={action.primary ? "font-heading text-sm font-semibold text-white" : "font-heading text-sm font-semibold text-[var(--text-primary)]"}>
                      {action.title}
                    </p>
                    <p className={action.primary ? "mt-0.5 text-xs text-white/80" : "mt-0.5 text-xs text-[var(--text-muted)]"}>
                      {action.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                Upcoming Matches
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingMatches.length === 0 && (
                <p className="py-4 text-center text-sm text-[var(--text-muted)]">No upcoming matches</p>
              )}
              {upcomingMatches.map((match) => (
                <div key={match.id} className="flex items-center gap-3 rounded-xl bg-[var(--bgsunk)] p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--ready-10)] text-[var(--ready)]">
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {match.homeTeam} vs {match.awayTeam}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {formatDate(match.date)} · {match.venue || "TBD"}
                    </p>
                  </div>
                  <StatusChip
                    variant={match.status === "LIVE" ? "info" : match.status === "SCHEDULED" ? "ready" : "waiting"}
                    size="sm"
                  >
                    {match.status}
                  </StatusChip>
                </div>
              ))}
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                <Link href="/dashboard/matches">
                  View all matches <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Megaphone className="h-5 w-5 text-[var(--info)]" aria-hidden="true" />
                Announcements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentAnnouncements.length === 0 && (
                <p className="py-4 text-center text-sm text-[var(--text-muted)]">No announcements yet</p>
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
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                <Link href="/dashboard/announcements">
                  View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
