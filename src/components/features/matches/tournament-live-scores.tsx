"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Activity,
  ArrowLeft,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Flag,
  MapPin,
  Plus,
  RotateCcw,
  Trophy,
  Users,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { StatusChip } from "@/components/ui/status-chip"
import { toast } from "@/components/ui/use-toast"
import { MatchScoreCard } from "@/components/features/matches/match-score-card"
import { MatchScoreEditor } from "@/components/features/matches/match-score-editor"
import { MATCH_STATUS_CHIP, formatMatchDateTime, toIstDateTimeInput } from "@/lib/matches"
import type { TournamentLiveData } from "@/lib/queries/matches"
import { createMatch, setTournamentStatus } from "@/app/tournaments/actions"

type ChipVariant = "ready" | "waiting" | "warn" | "info" | "blocked" | "text-muted"

const TOURNAMENT_STATUS: Record<string, { label: string; status: ChipVariant }> = {
  DRAFT: { label: "Draft", status: "waiting" },
  REGISTRATION_OPEN: { label: "Registration Open", status: "ready" },
  REGISTRATION_CLOSED: { label: "Registration Closed", status: "warn" },
  IN_PROGRESS: { label: "In Progress", status: "ready" },
  COMPLETED: { label: "Completed", status: "text-muted" },
  CANCELLED: { label: "Cancelled", status: "blocked" },
}

const selectClass =
  "w-full min-h-[44px] bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"

/** Quick form to add a match from the Scorekeeper panel. */
function QuickMatchForm({
  tournamentId,
  teams,
  onDone,
}: {
  tournamentId: string
  teams: Array<{ id: string; name: string }>
  onDone: () => void
}) {
  const router = useRouter()
  const [homeTeamId, setHomeTeamId] = React.useState("")
  const [awayTeamId, setAwayTeamId] = React.useState("")
  const [date, setDate] = React.useState("")
  const [venue, setVenue] = React.useState("")
  const [round, setRound] = React.useState("")
  const [saving, setSaving] = React.useState(false)

  // Default to the current India time so the organizer can score right away.
  React.useEffect(() => {
    setDate(toIstDateTimeInput(new Date()))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!homeTeamId || !awayTeamId) {
      toast({ title: "Select both teams", variant: "destructive" })
      return
    }
    if (homeTeamId === awayTeamId) {
      toast({ title: "Select two different teams", variant: "destructive" })
      return
    }
    setSaving(true)
    try {
      const result = await createMatch({
        tournamentId,
        homeTeamId,
        awayTeamId,
        date,
        venue,
        round,
      })
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Match added", description: "Score buttons are now below the match." })
      onDone()
      router.refresh()
    } catch (err) {
      console.error("[live] Add match failed:", err)
      toast({ title: "Error", description: "Could not add the match. Please try again.", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border)] p-4"
    >
      <p className="font-heading text-sm font-semibold text-[var(--text-primary)]">
        Add a match to score
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="quick-home-team">Home team</Label>
          <select
            id="quick-home-team"
            value={homeTeamId}
            onChange={(e) => setHomeTeamId(e.target.value)}
            className={selectClass}
          >
            <option value="">Select home team</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="quick-away-team">Away team</Label>
          <select
            id="quick-away-team"
            value={awayTeamId}
            onChange={(e) => setAwayTeamId(e.target.value)}
            className={selectClass}
          >
            <option value="">Select away team</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="quick-match-date">Date and time (IST)</Label>
          <Input
            id="quick-match-date"
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="quick-match-round">Round (optional)</Label>
          <Input
            id="quick-match-round"
            value={round}
            onChange={(e) => setRound(e.target.value)}
            placeholder="e.g., Group A, Final"
            maxLength={60}
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="quick-match-venue">Venue (optional)</Label>
          <Input
            id="quick-match-venue"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="e.g., Main Ground"
            maxLength={120}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={saving}>
          <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
          {saving ? "Adding..." : "Add Match"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
      </div>
      <p className="text-xs text-[var(--text-muted)]">
        After you add the match, it shows below with score buttons. Tap a button to start the live
        score.
      </p>
    </form>
  )
}

export function TournamentLiveScores({
  tournament,
  canManage,
}: {
  tournament: TournamentLiveData
  canManage: boolean
}) {
  const router = useRouter()
  const [showAddMatch, setShowAddMatch] = React.useState(tournament.matches.length === 0)
  const [confirmEnd, setConfirmEnd] = React.useState(false)
  const [statusSaving, setStatusSaving] = React.useState(false)
  const isClosed = tournament.status === "COMPLETED" || tournament.status === "CANCELLED"

  // Live scores update by themselves while the page is open.
  React.useEffect(() => {
    const interval = window.setInterval(() => router.refresh(), 3000)
    return () => window.clearInterval(interval)
  }, [router])

  const busy = statusSaving

  const changeTournamentStatus = async (next: "COMPLETED" | "IN_PROGRESS") => {
    setStatusSaving(true)
    try {
      const result = await setTournamentStatus({ tournamentId: tournament.id, status: next })
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      setConfirmEnd(false)
      toast({
        title: next === "COMPLETED" ? "Tournament ended" : "Tournament reopened",
        description:
          next === "COMPLETED"
            ? "Live matches are marked Completed. Scores are locked."
            : "Score buttons are open again.",
      })
      router.refresh()
    } catch (err) {
      console.error("[live] Tournament status failed:", err)
      toast({
        title: "Error",
        description: "Could not update the tournament. Please try again.",
        variant: "destructive",
      })
    } finally {
      setStatusSaving(false)
    }
  }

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
              {isClosed ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => changeTournamentStatus("IN_PROGRESS")}
                >
                  <RotateCcw className="w-4 h-4 mr-2" aria-hidden="true" />
                  {busy ? "Opening..." : "Reopen Tournament"}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={busy}
                  onClick={() => setConfirmEnd(true)}
                >
                  <Flag className="w-4 h-4 mr-2" aria-hidden="true" />
                  End Tournament
                </Button>
              )}
            </>
          )}
        </div>

        {canManage && confirmEnd && !isClosed && (
          <Card className="border-[var(--blocked)]">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-heading font-semibold text-[var(--text-primary)]">
                  End this tournament?
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Live matches will be marked Completed. Score buttons lock until you reopen it.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={busy}
                  onClick={() => changeTournamentStatus("COMPLETED")}
                >
                  <CheckCircle2 className="w-4 h-4 mr-1" aria-hidden="true" />
                  {busy ? "Ending..." : "Yes, end tournament"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => setConfirmEnd(false)}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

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
                Scores update by themselves every 3 seconds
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
                  <Button variant="outline" asChild>
                    <Link href={`/tournaments/${tournament.id}`}>Open tournament page</Link>
                  </Button>
                  <Button asChild>
                    <a href="#scorekeeper">Add a match below</a>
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
          <Card id="scorekeeper" className="scroll-mt-24">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Scorekeeper — Add Live Score
              </CardTitle>
              <CardDescription>
                Tap a score button. The change shows here and on the public Live Score page at once.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isClosed && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border)] p-4">
                  <p className="text-sm text-[var(--text-muted)]">
                    This tournament is ended. Scores are locked. Reopen it to add or fix scores.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => changeTournamentStatus("IN_PROGRESS")}
                  >
                    <RotateCcw className="w-4 h-4 mr-1" aria-hidden="true" />
                    Reopen Tournament
                  </Button>
                </div>
              )}
              {tournament.teams.length < 2 ? (
                <div className="space-y-3">
                  <p className="text-sm text-[var(--text-muted)]">
                    This tournament needs at least 2 teams before you can add a match and score.
                  </p>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/tournaments/${tournament.id}`}>Add teams on the tournament page</Link>
                  </Button>
                </div>
              ) : (
                <>
                  {tournament.matches.length === 0 && (
                    <p className="text-sm text-[var(--text-muted)]">
                      No matches to score yet. Add a match below, then tap a score button.
                    </p>
                  )}
                  {tournament.matches.map((match) => {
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
                        {isClosed ? (
                          <p className="text-sm text-[var(--text-muted)]">
                            Tournament ended. Reopen the tournament to change this score.
                          </p>
                        ) : (
                          <MatchScoreEditor match={match} />
                        )}
                      </div>
                    )
                  })}
                  {isClosed ? null : showAddMatch ? (
                    <QuickMatchForm
                      tournamentId={tournament.id}
                      teams={tournament.teams}
                      onDone={() => setShowAddMatch(false)}
                    />
                  ) : (
                    <div className="flex justify-end border-t border-[var(--border)] pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAddMatch(true)}
                      >
                        <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
                        Add Match
                      </Button>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
