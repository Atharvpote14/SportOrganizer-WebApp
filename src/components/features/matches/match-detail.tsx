"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Calendar, Clock, MapPin, StickyNote, Trophy } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusChip } from "@/components/ui/status-chip"
import { TeamBadge } from "@/components/features/matches/team-badge"
import { MatchScoreEditor } from "@/components/features/matches/match-score-editor"
import {
  MATCH_STATUS_CHIP,
  formatMatchDateTime,
  formatMatchDay,
  formatMatchTime,
  formatScoreDetail,
  matchHasScore,
  matchResultText,
  matchWinner,
  type MatchScoreCardData,
} from "@/lib/matches"
import type { MatchDetailData } from "@/lib/queries/matches"
import { cn } from "@/lib/utils"

interface MatchDetailProps {
  match: MatchDetailData
  canManage: boolean
}

export function MatchDetail({ match, canManage }: MatchDetailProps) {
  const router = useRouter()

  // Scores update by themselves while the page is open.
  React.useEffect(() => {
    const interval = window.setInterval(() => router.refresh(), 3000)
    return () => window.clearInterval(interval)
  }, [router])

  const chip = MATCH_STATUS_CHIP[match.status] ?? { label: match.status, status: "info" as const }
  const hasScore = matchHasScore(match)
  const winner = matchWinner(match)
  const resultText = matchResultText(match)
  const isLive = match.status === "LIVE"

  const scoreTeamRow = (
    side: "home" | "away",
    name: string,
    shortName: string | null,
    logo: string | null,
    score: number | null,
    detail: string | null
  ) => (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-[var(--radius-md)] border px-4 py-3.5",
        winner === side
          ? "border-[var(--ready)] bg-[var(--ready-10)]"
          : "border-[var(--border)] bg-[var(--surface)]"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <TeamBadge name={name} logo={logo} size="lg" />
        <div className="min-w-0">
          <p className="truncate font-heading text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
            {name}
          </p>
          <p className="caption uppercase tracking-[0.08em] text-[var(--text-muted)]">
            {shortName ? shortName : side === "home" ? "Home team" : "Away team"}
          </p>
        </div>
      </div>
      {hasScore ? (
        <div className="text-right">
          <span
            className={cn(
              "block font-heading text-4xl font-extrabold leading-none tabular-nums sm:text-5xl",
              winner === side ? "text-[var(--ready)]" : "text-[var(--text-primary)]"
            )}
          >
            {score}
          </span>
          {formatScoreDetail(detail) && (
            <span className="mt-1 block text-sm tabular-nums text-[var(--text-secondary)]">
              {formatScoreDetail(detail)}
            </span>
          )}
        </div>
      ) : (
        <span className="font-mono text-sm font-bold text-[var(--text-muted)]">—</span>
      )}
    </div>
  )

  return (
    <div className="section bg-[var(--bgsunk)]">
      <div className="container space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/tournaments/${match.tournamentId}`}>
              <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
              Back to Tournament
            </Link>
          </Button>
          {canManage && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/dashboard/matches/${match.id}/edit`}>Edit Match</Link>
            </Button>
          )}
        </div>

        {/* Scorecard */}
        <Card className={cn("overflow-hidden", isLive && "border-[var(--ready)]")}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bgsunk)] px-4 py-3 sm:px-6">
            <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
              <Link
                href={`/tournaments/${match.tournamentId}`}
                className="font-medium text-[var(--text-secondary)] hover:underline"
              >
                {match.tournamentName}
              </Link>
              <span className="text-[var(--text-muted)]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono uppercase tracking-[0.08em] text-[var(--text-muted)]">
                {match.sportLabel}
              </span>
              {match.round && (
                <>
                  <span className="text-[var(--text-muted)]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    {match.round}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden text-[11px] text-[var(--text-muted)] sm:inline">
                Updates automatically every 3 seconds
              </span>
              <StatusChip status={chip.status} label={chip.label} size="sm" />
            </div>
          </div>

          <CardContent className="space-y-6 p-5 sm:p-8">
            <h1 className="text-center font-heading text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {match.homeTeamName}
              <span className="mx-2 font-normal text-[var(--text-muted)]">vs</span>
              {match.awayTeamName}
            </h1>

            <div className="mx-auto max-w-2xl space-y-3">
              {scoreTeamRow(
                "home",
                match.homeTeamName,
                match.homeTeamShortName,
                match.homeTeamLogo,
                match.homeScore,
                match.homeScoreDetail
              )}

              <div className="flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-[var(--border)]" />
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-0.5 font-mono text-[11px] font-bold text-[var(--text-muted)]">
                  VS
                </span>
                <span className="h-px flex-1 bg-[var(--border)]" />
              </div>

              {scoreTeamRow(
                "away",
                match.awayTeamName,
                match.awayTeamShortName,
                match.awayTeamLogo,
                match.awayScore,
                match.awayScoreDetail
              )}
            </div>

            {/* Result line */}
            <div className="text-center">
              {resultText ? (
                <p
                  className={cn(
                    "font-heading text-base font-semibold sm:text-lg",
                    isLive || winner ? "text-[var(--ready)]" : "text-[var(--text-secondary)]"
                  )}
                >
                  {isLive && (
                    <span
                      className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[var(--ready)] align-middle animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                  {resultText}
                </p>
              ) : (
                <p className="font-heading text-base font-semibold text-[var(--text-secondary)] sm:text-lg">
                  Match starts at {formatMatchTime(match.date)} on {formatMatchDay(match.date)}
                </p>
              )}
              {match.resultInfo?.trim() && (
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{match.resultInfo.trim()}</p>
              )}
            </div>

            {/* Quick facts */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-[var(--border)] pt-5 text-sm text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                {formatMatchDateTime(match.date)}
              </span>
              {match.venue && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                  {match.venue}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                {match.tournamentName}
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Match info */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Match Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-[var(--text-muted)]">Tournament</dt>
                  <dd className="mt-0.5">
                    <Link
                      href={`/tournaments/${match.tournamentId}`}
                      className="text-[var(--text-primary)] hover:underline"
                    >
                      {match.tournamentName}
                    </Link>
                    <span className="ml-2 text-xs text-[var(--text-muted)]">
                      {match.tournamentStatusLabel}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Sport</dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">{match.sportLabel}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Date and time (IST)</dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">{formatMatchDateTime(match.date)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Round</dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">{match.round || "Not set"}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Venue</dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">{match.venue || "Not set"}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Status</dt>
                  <dd className="mt-0.5">
                    <StatusChip status={chip.status} label={chip.label} size="sm" />
                  </dd>
                </div>
                {match.notes && (
                  <div className="sm:col-span-2">
                    <dt className="flex items-center gap-1 text-[var(--text-muted)]">
                      <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
                      Notes
                    </dt>
                    <dd className="mt-1 whitespace-pre-line text-[var(--text-secondary)]">{match.notes}</dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>

          {/* Scorekeeper or share hint */}
          <div className="space-y-6">
            {canManage ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Scorekeeper</CardTitle>
                  <CardDescription>
                    Tap a score button. The change shows on this page for everyone at once.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <MatchScoreEditor match={match as MatchScoreCardData} />
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="space-y-2 pt-6 text-sm text-[var(--text-secondary)]">
                  <p className="font-heading font-semibold text-[var(--text-primary)]">Live scorecard</p>
                  <p>
                    This page refreshes by itself. Keep it open to follow the score as the organizer
                    updates it.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
