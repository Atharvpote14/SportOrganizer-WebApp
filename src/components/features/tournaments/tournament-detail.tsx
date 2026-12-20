"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Trophy,
  Activity,
  Plus,
  Save,
  Clock,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { StatusChip } from "@/components/ui/status-chip"
import { toast } from "@/components/ui/use-toast"
import { MATCH_STATUS_OPTIONS } from "@/lib/tournaments"
import type {
  TournamentDetailData,
  TournamentDetailMatch,
} from "@/lib/queries/tournaments"
import {
  addTournamentTeam,
  createMatch,
  updateMatchScore,
} from "@/app/tournaments/actions"
import { TournamentThumbnail } from "@/components/features/tournaments/tournament-thumbnail"

type ChipVariant = "ready" | "waiting" | "warn" | "info" | "blocked" | "text-muted"

const TOURNAMENT_STATUS: Record<string, { label: string; status: ChipVariant }> = {
  DRAFT: { label: "Draft", status: "waiting" },
  REGISTRATION_OPEN: { label: "Registration Open", status: "ready" },
  REGISTRATION_CLOSED: { label: "Registration Closed", status: "warn" },
  IN_PROGRESS: { label: "In Progress", status: "info" },
  COMPLETED: { label: "Completed", status: "text-muted" },
  CANCELLED: { label: "Cancelled", status: "blocked" },
}

const MATCH_STATUS: Record<string, { label: string; status: ChipVariant }> = {
  SCHEDULED: { label: "Scheduled", status: "waiting" },
  LIVE: { label: "Live", status: "ready" },
  COMPLETED: { label: "Completed", status: "info" },
  POSTPONED: { label: "Postponed", status: "warn" },
  CANCELLED: { label: "Cancelled", status: "blocked" },
}

const selectClass =
  "w-full min-h-[44px] bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  })
}

function formatDate(iso: string | null): string {
  if (!iso) return "TBD"
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  })
}

function TeamBadge({ name, logo }: { name: string; logo: string | null }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bgsunk)] text-xs font-bold text-[var(--text-secondary)]">
      {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : initials}
    </span>
  )
}

function MatchScoreEditor({ match }: { match: TournamentDetailMatch }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [homeScore, setHomeScore] = React.useState(match.homeScore === null ? "" : String(match.homeScore))
  const [awayScore, setAwayScore] = React.useState(match.awayScore === null ? "" : String(match.awayScore))
  const [status, setStatus] = React.useState(match.status)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (open) return
    setHomeScore(match.homeScore === null ? "" : String(match.homeScore))
    setAwayScore(match.awayScore === null ? "" : String(match.awayScore))
    setStatus(match.status)
  }, [match.homeScore, match.awayScore, match.status, open])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const toScore = (value: string) => (value.trim() === "" ? null : Number(value))
    setSaving(true)
    try {
      const result = await updateMatchScore({
        matchId: match.id,
        homeScore: toScore(homeScore),
        awayScore: toScore(awayScore),
        status,
      })
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({
        title: "Score saved",
        description: `${match.homeTeamName} vs ${match.awayTeamName} updated.`,
      })
      setOpen(false)
      router.refresh()
    } catch (err) {
      console.error("[tournaments] Save score failed:", err)
      toast({ title: "Error", description: "Could not save the score. Please try again.", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  if (!open) {
    return (
      <div className="pt-3 border-t border-[var(--border)] flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Activity className="w-4 h-4 mr-1" aria-hidden="true" />
          Update score
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSave} className="pt-3 border-t border-[var(--border)] space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
        <div>
          <Label htmlFor={`home-score-${match.id}`}>{match.homeTeamName} score</Label>
          <Input
            id={`home-score-${match.id}`}
            type="number"
            min={0}
            step={1}
            value={homeScore}
            onChange={(e) => setHomeScore(e.target.value)}
            placeholder="0"
          />
        </div>
        <div>
          <Label htmlFor={`away-score-${match.id}`}>{match.awayTeamName} score</Label>
          <Input
            id={`away-score-${match.id}`}
            type="number"
            min={0}
            step={1}
            value={awayScore}
            onChange={(e) => setAwayScore(e.target.value)}
            placeholder="0"
          />
        </div>
        <div>
          <Label htmlFor={`match-status-${match.id}`}>Match status</Label>
          <select
            id={`match-status-${match.id}`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={selectClass}
          >
            {MATCH_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={saving}>
            <Save className="w-4 h-4 mr-1" aria-hidden="true" />
            {saving ? "Saving..." : "Save"}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)} disabled={saving}>
            Cancel
          </Button>
        </div>
      </div>
      <p className="text-xs text-[var(--text-muted)]">
        Set status to Live and save to show the score to everyone. Live and Completed matches need both scores.
      </p>
    </form>
  )
}

export function TournamentDetail({
  tournament,
  canManage,
}: {
  tournament: TournamentDetailData
  canManage: boolean
}) {
  const router = useRouter()

  React.useEffect(() => {
    const interval = window.setInterval(() => router.refresh(), 10000)
    return () => window.clearInterval(interval)
  }, [router])

  const status = TOURNAMENT_STATUS[tournament.status] ?? {
    label: tournament.statusLabel,
    status: "info" as ChipVariant,
  }
  const liveMatches = tournament.matches.filter((m) => m.status === "LIVE").length

  const [teamName, setTeamName] = React.useState("")
  const [teamShort, setTeamShort] = React.useState("")
  const [addingTeam, setAddingTeam] = React.useState(false)

  const [homeTeamId, setHomeTeamId] = React.useState("")
  const [awayTeamId, setAwayTeamId] = React.useState("")
  const [matchDate, setMatchDate] = React.useState("")
  const [matchVenue, setMatchVenue] = React.useState(tournament.venue ?? "")
  const [round, setRound] = React.useState("")
  const [addingMatch, setAddingMatch] = React.useState(false)

  const handleAddTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!teamName.trim()) {
      toast({ title: "Error", description: "Team name is required", variant: "destructive" })
      return
    }
    setAddingTeam(true)
    try {
      const result = await addTournamentTeam({
        tournamentId: tournament.id,
        name: teamName,
        shortName: teamShort,
      })
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Team added", description: `${teamName.trim()} is now in this tournament.` })
      setTeamName("")
      setTeamShort("")
      router.refresh()
    } catch (err) {
      console.error("[tournaments] Add team failed:", err)
      toast({ title: "Error", description: "Could not add the team. Please try again.", variant: "destructive" })
    } finally {
      setAddingTeam(false)
    }
  }

  const handleAddMatch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!homeTeamId || !awayTeamId) {
      toast({ title: "Error", description: "Select both teams", variant: "destructive" })
      return
    }
    if (homeTeamId === awayTeamId) {
      toast({ title: "Error", description: "Choose two different teams", variant: "destructive" })
      return
    }
    if (!matchDate) {
      toast({ title: "Error", description: "Enter the match date and time", variant: "destructive" })
      return
    }
    setAddingMatch(true)
    try {
      const result = await createMatch({
        tournamentId: tournament.id,
        homeTeamId,
        awayTeamId,
        date: matchDate,
        venue: matchVenue,
        round,
      })
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Match added", description: "The match is now on the schedule." })
      setHomeTeamId("")
      setAwayTeamId("")
      setMatchDate("")
      setRound("")
      router.refresh()
    } catch (err) {
      console.error("[tournaments] Add match failed:", err)
      toast({ title: "Error", description: "Could not add the match. Please try again.", variant: "destructive" })
    } finally {
      setAddingMatch(false)
    }
  }

  const locationLine = [tournament.venue, tournament.city, tournament.state, tournament.country]
    .filter(Boolean)
    .join(", ")

  return (
    <div className="section bg-[var(--bgsunk)]">
      <div className="container space-y-6">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/tournaments">
              <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
              Back to Tournaments
            </Link>
          </Button>
        </div>

        {/* Hero */}
        <Card className="overflow-hidden">
          <div className="relative h-56 sm:h-72 w-full bg-gradient-to-br from-[var(--rail)] to-[var(--bgsunk)]">
            {tournament.thumbnailUrl ? (
              <TournamentThumbnail
                src={tournament.thumbnailUrl}
                focusX={tournament.thumbnailFocusX}
                focusY={tournament.thumbnailFocusY}
                zoom={tournament.thumbnailZoom}
                className="absolute inset-0"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" aria-hidden="true" />
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <StatusChip status={status.status} label={status.label} size="sm" />
                <StatusChip status="info" label={tournament.sportLabel} showDot={false} size="sm" />
                {liveMatches > 0 && (
                  <StatusChip status="ready" label={`${liveMatches} live`} showDot size="sm" />
                )}
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">{tournament.name}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  {formatDate(tournament.startDate)} - {formatDate(tournament.endDate)}
                </span>
                {tournament.venue && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                    {tournament.venue}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  {tournament.formatLabel}
                </span>
              </p>
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="caption text-[var(--text-muted)] flex items-center gap-1">
                <Users className="w-4 h-4" aria-hidden="true" /> Teams
              </p>
              <p className="font-heading text-2xl font-bold text-[var(--text-primary)]">
                {tournament.registeredTeams}/{tournament.maxTeams}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="caption text-[var(--text-muted)] flex items-center gap-1">
                <Calendar className="w-4 h-4" aria-hidden="true" /> Matches
              </p>
              <p className="font-heading text-2xl font-bold text-[var(--text-primary)]">
                {tournament.matches.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="caption text-[var(--text-muted)] flex items-center gap-1">
                <Activity className="w-4 h-4" aria-hidden="true" /> Live now
              </p>
              <p className="font-heading text-2xl font-bold text-[var(--text-primary)]">{liveMatches}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="caption text-[var(--text-muted)] flex items-center gap-1">
                <Trophy className="w-4 h-4" aria-hidden="true" /> Prize pool
              </p>
              <p className="font-heading text-2xl font-bold text-[var(--text-primary)]">
                ₹{tournament.prizePool.toLocaleString("en-IN")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Scorekeeper panel */}
        {canManage && (
          <Card>
            <CardHeader>
              <CardTitle>Admin / Scorekeeper Panel</CardTitle>
              <CardDescription>
                Add teams and matches, then update scores. Changes show on this page for everyone.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={handleAddTeam} className="space-y-3">
                <p className="font-heading font-semibold text-[var(--text-primary)]">Quick add team</p>
                <div className="grid gap-3 sm:grid-cols-[1fr_160px_auto] sm:items-end">
                  <div>
                    <Label htmlFor="quick-team-name">Team name</Label>
                    <Input
                      id="quick-team-name"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g., Riverside FC"
                      maxLength={80}
                    />
                  </div>
                  <div>
                    <Label htmlFor="quick-team-short">Short name</Label>
                    <Input
                      id="quick-team-short"
                      value={teamShort}
                      onChange={(e) => setTeamShort(e.target.value)}
                      placeholder="RFC"
                      maxLength={12}
                    />
                  </div>
                  <Button type="submit" disabled={addingTeam}>
                    <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
                    {addingTeam ? "Adding..." : "Add Team"}
                  </Button>
                </div>
              </form>

              {tournament.teams.length >= 2 ? (
                <form onSubmit={handleAddMatch} className="space-y-3 pt-5 border-t border-[var(--border)]">
                  <p className="font-heading font-semibold text-[var(--text-primary)]">Add match</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="match-home">Home team</Label>
                      <select
                        id="match-home"
                        value={homeTeamId}
                        onChange={(e) => setHomeTeamId(e.target.value)}
                        className={selectClass}
                      >
                        <option value="">Select home team</option>
                        {tournament.teams.map((team) => (
                          <option key={team.id} value={team.id}>
                            {team.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="match-away">Away team</Label>
                      <select
                        id="match-away"
                        value={awayTeamId}
                        onChange={(e) => setAwayTeamId(e.target.value)}
                        className={selectClass}
                      >
                        <option value="">Select away team</option>
                        {tournament.teams.map((team) => (
                          <option key={team.id} value={team.id}>
                            {team.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="match-date">Date and time (IST)</Label>
                      <Input
                        id="match-date"
                        type="datetime-local"
                        value={matchDate}
                        onChange={(e) => setMatchDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="match-venue">Venue</Label>
                      <Input
                        id="match-venue"
                        value={matchVenue}
                        onChange={(e) => setMatchVenue(e.target.value)}
                        placeholder="e.g., Main Stadium"
                        maxLength={120}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="match-round">Round (optional)</Label>
                      <Input
                        id="match-round"
                        value={round}
                        onChange={(e) => setRound(e.target.value)}
                        placeholder="e.g., Quarterfinal, Group A, Final"
                        maxLength={60}
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={addingMatch}>
                    <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
                    {addingMatch ? "Adding..." : "Add Match"}
                  </Button>
                </form>
              ) : (
                <p className="pt-5 border-t border-[var(--border)] text-sm text-[var(--text-muted)]">
                  Add at least 2 teams to create a match.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Live scores */}
        <section aria-labelledby="live-scores-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="live-scores-heading" className="heading-3">
                Live Scores
              </h2>
              <p className="body-sm text-[var(--text-muted)]">
                Scores update by themselves every 10 seconds.
              </p>
            </div>
            {liveMatches > 0 && <StatusChip status="ready" label="Live now" size="md" />}
          </div>

          {tournament.matches.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Clock className="w-10 h-10 mx-auto text-[var(--text-muted)] mb-3" aria-hidden="true" />
                <p className="font-heading font-semibold text-[var(--text-primary)]">No matches yet</p>
                <p className="text-sm text-[var(--text-muted)]">
                  {canManage
                    ? "Add teams and a match in the panel above to start scoring."
                    : "Match schedule will be published here soon."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {tournament.matches.map((match) => {
                const matchStatus = MATCH_STATUS[match.status] ?? {
                  label: match.status,
                  status: "info" as ChipVariant,
                }
                const hasScore = match.homeScore !== null && match.awayScore !== null
                return (
                  <Card
                    key={match.id}
                    className={match.status === "LIVE" ? "border-[var(--ready)]" : undefined}
                  >
                    <CardContent className="p-4 space-y-4 pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                          {match.round && (
                            <span className="font-mono uppercase tracking-[0.08em]">{match.round}</span>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            {formatDateTime(match.date)}
                          </span>
                          {match.venue && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                              {match.venue}
                            </span>
                          )}
                        </div>
                        <StatusChip status={matchStatus.status} label={matchStatus.label} size="sm" />
                      </div>

                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <TeamBadge name={match.homeTeamName} logo={match.homeTeamLogo} />
                          <span className="font-heading font-semibold text-[var(--text-primary)] truncate">
                            {match.homeTeamName}
                          </span>
                        </div>
                        <div className="text-center px-2">
                          {hasScore ? (
                            <span className="font-heading text-2xl font-bold tabular-nums text-[var(--text-primary)] whitespace-nowrap">
                              {match.homeScore}
                              <span className="text-[var(--text-muted)] mx-1">-</span>
                              {match.awayScore}
                            </span>
                          ) : (
                            <span className="font-mono text-sm text-[var(--text-muted)]">VS</span>
                          )}
                        </div>
                        <div className="flex items-center justify-end gap-3 min-w-0">
                          <span className="font-heading font-semibold text-[var(--text-primary)] truncate text-right">
                            {match.awayTeamName}
                          </span>
                          <TeamBadge name={match.awayTeamName} logo={match.awayTeamLogo} />
                        </div>
                      </div>

                      {canManage && <MatchScoreEditor match={match} />}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </section>

        {/* Teams */}
        <section aria-labelledby="teams-heading" className="space-y-4">
          <h2 id="teams-heading" className="heading-3">
            Teams
          </h2>
          {tournament.teams.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-sm text-[var(--text-muted)]">
                No teams have been added to this tournament yet.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tournament.teams.map((team) => (
                <Card key={team.id}>
                  <CardContent className="p-4 flex items-center gap-3 pt-4">
                    <TeamBadge name={team.name} logo={team.logo} />
                    <div className="min-w-0">
                      <p className="font-heading font-semibold text-[var(--text-primary)] truncate">
                        {team.name}
                      </p>
                      <p className="caption text-[var(--text-muted)]">
                        {team.shortName ? team.shortName : "Team"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Details */}
        <section aria-labelledby="details-heading" className="space-y-4">
          <h2 id="details-heading" className="heading-3">
            Tournament Details
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">About</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {tournament.description || "No description has been added for this tournament."}
                </p>
                {locationLine && (
                  <p className="text-sm text-[var(--text-secondary)] flex items-start gap-2">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
                    {locationLine}
                  </p>
                )}
                <p className="text-sm text-[var(--text-secondary)] flex items-start gap-2">
                  <Calendar className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
                  {formatDate(tournament.startDate)} - {formatDate(tournament.endDate)}
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  Entry fee: ₹{tournament.entryFee.toLocaleString("en-IN")}
                </p>
                {(tournament.contactEmail || tournament.contactPhone) && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Contact: {[tournament.contactEmail, tournament.contactPhone].filter(Boolean).join(" · ")}
                  </p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Rules & Regulations</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-line text-[var(--text-secondary)]">
                  {tournament.rules || "No rules have been added for this tournament."}
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  )
}
