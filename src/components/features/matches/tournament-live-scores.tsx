"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Activity,
  ArrowLeft,
  Calendar,
  CalendarClock,
  MapPin,
  Plus,
  Trophy,
  Users,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusChip } from "@/components/ui/status-chip"
import { MatchScoreCard } from "@/components/features/matches/match-score-card"
import { MatchScoreEditor } from "@/components/features/matches/match-score-editor"
import { MATCH_STATUS_CHIP, formatMatchDateTime } from "@/lib/matches"
import type { TournamentLiveData } from "@/lib/queries/matches"

type ChipVariant = "ready" | "waiting" | "warn" | "info" | "blocked" | "text-muted"

const TOURNAMENT_STATUS: Record<string, { label: string; status: ChipVariant }> = {
  DRAFT: { label: "Draft", status: "waiting" },
  REGISTRATION_OPEN: { label: "Registration Open", status: "ready" },
  REGISTRATION_CLOSED: { label: "Registration Closed", status: "warn" },
  IN_PROGRESS: { label: "In Progress", status: "ready" },
  COMPLETED: { label: "Completed", status: "text-muted" },
  CANCELLED: { label: "Cancelled", status: "blocked" },
}

export function TournamentLiveScores({
  tournament,
  canManage,
}: {
  tournament: TournamentLiveData
  canManage: boolean
}) {
  const router = useRouter()

  // Live scores update by themselves while the page is open.
  React.useEffect(() => {
    const interval = window.setInterval(() => router.refresh(), 8000)
    return () => window.clearInterval(interval)
  }, [router])

  const status = TOURNAMENT_STATUS[tournament.status] ?? {
    label: tournament.statusLabel,
    status: "info" as ChipVariant,
  }
  const liveMatches = tournament.matches.filter((match) => match.status === "LIVE")
  const upcomingMatches = tournament.matches.filter(
    (match) => match.status === "SCHEDULED" || match.status === "POSTPONED"
  )
  const finishedMatches = tournament.matches.filter(
    (match) => !["LIVE", "SCHEDULED", "POSTPONED"].includes(match.status)
  )

  return (
    <div className="section bg-[var(--bgsunk)]">
      <div className="container space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/tournaments/${tournament.id}`}>
              <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
              Back to Tournament
            </Link>
          </Button>
          {canManage && (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/tournaments/${tournament.id}`}>
                  <Users className="w-4 h-4 mr-2" aria-hidden="true" />
                  Add Teams / Matches
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/matches/new">
                  <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                  Schedule Match
                </Link>
              </Button>
            </>
          )}
        </div>

        {/* Header */}
        <Card className="overflow-hidden">
          <div className="relative bg-gradient-to-br from-[var(--rail)] to-[var(--bgsunk)] p-5 sm:p-8">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <StatusChip status="ready" label="Live Score" size="sm" />
              <StatusChip status={status.status} label={status.label} size="sm" showDot={false} />
              <StatusChip status="info" label={tournament.sportLabel} size="sm" showDot={false} />
              {liveMatches.length > 0 && (
                <StatusChip status="ready" label={`${liveMatches.length} live now`} size="sm" />
              )}
            </div>
            <h1 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              {tournament.name}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
              <span className="flex items-center gap-1">
                <Activity className="w-4 h-4" aria-hidden="true" />
                Scores update by themselves every 8 seconds
              </span>
              {tournament.venue && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  {tournament.venue}
                </span>
              )}
            </p>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-4">
              <p className="caption flex items-center gap-1 text-[var(--text-muted)]">
                <Activity className="w-4 h-4" aria-hidden="true" /> Live now
              </p>
              <p className="font-heading text-2xl font-bold text-[var(--text-primary)]">
                {liveMatches.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="caption flex items-center gap-1 text-[var(--text-muted)]">
                <Calendar className="w-4 h-4" aria-hidden="true" /> Matches
              </p>
              <p className="font-heading text-2xl font-bold text-[var(--text-primary)]">
                {tournament.matches.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="caption flex items-center gap-1 text-[var(--text-muted)]">
                <Trophy className="w-4 h-4" aria-hidden="true" /> Teams
              </p>
              <p className="font-heading text-2xl font-bold text-[var(--text-primary)]">
                {tournament.teamsCount}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Public scoreboard cards */}
        {tournament.matches.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <CalendarClock
                className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <p className="font-heading font-semibold text-[var(--text-primary)]">
                No matches yet
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                {canManage
                  ? "Add at least 2 teams on the tournament page, then schedule a match to start scoring."
                  : "Match schedule will be published here soon."}
              </p>
              {canManage && (
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button asChild>
                    <Link href={`/tournaments/${tournament.id}`}>Open tournament page</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/dashboard/matches/new">Schedule a match</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {liveMatches.length > 0 && (
              <section aria-labelledby="live-now-heading" className="space-y-4">
                <h2 id="live-now-heading" className="heading-3">
                  Live Now
                </h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {liveMatches.map((match) => (
                    <MatchScoreCard key={match.id} match={match} showTournament={false} />
                  ))}
                </div>
              </section>
            )}

            {upcomingMatches.length > 0 && (
              <section aria-labelledby="upcoming-heading" className="space-y-4">
                <h2 id="upcoming-heading" className="heading-3">
                  Upcoming Matches
                </h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {upcomingMatches.map((match) => (
                    <MatchScoreCard key={match.id} match={match} showTournament={false} />
                  ))}
                </div>
              </section>
            )}

            {finishedMatches.length > 0 && (
              <section aria-labelledby="results-heading" className="space-y-4">
                <h2 id="results-heading" className="heading-3">
                  Results
                </h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {finishedMatches.map((match) => (
                    <MatchScoreCard key={match.id} match={match} showTournament={false} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Scorekeeper panel: organizer/admin adds live scores here */}
        {canManage && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Scorekeeper — Add Live Score
              </CardTitle>
              <CardDescription>
                Enter the score and set the status to Live. Everyone sees the change here and on
                the public Live Score page.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {tournament.matches.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">
                  No matches to score yet. Add teams and a match first.
                </p>
              ) : (
                tournament.matches.map((match) => {
                  const chip = MATCH_STATUS_CHIP[match.status] ?? {
                    label: match.status,
                    status: "info" as const,
                  }
                  return (
                    <div
                      key={match.id}
                      className={
                        match.status === "LIVE"
                          ? "space-y-3 rounded-[var(--radius-md)] border border-[var(--ready)] p-4"
                          : "space-y-3 rounded-[var(--radius-md)] border border-[var(--border)] p-4"
                      }
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-heading font-semibold text-[var(--text-primary)]">
                            {match.homeTeamName} <span className="text-[var(--text-muted)]">vs</span>{" "}
                            {match.awayTeamName}
                          </p>
                          <p className="caption text-[var(--text-muted)]">
                            {formatMatchDateTime(match.date)}
                            {match.round ? ` · ${match.round}` : ""}
                            {match.venue ? ` · ${match.venue}` : ""}
                          </p>
                        </div>
                        <StatusChip status={chip.status} label={chip.label} size="sm" />
                      </div>
                      <MatchScoreEditor match={match} />
                    </div>
                  )
                })
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
