"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Calendar, MapPin, Save, Trash2, Trophy, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip } from "@/components/ui/status-chip"
import { TeamBadge } from "@/components/features/matches/team-badge"
import { ActionLoader } from "@/components/ui/action-loader"
import { toast } from "@/components/ui/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  MATCH_STATUS_CHIP,
  formatMatchDateTime,
  parseIstDateTimeInput,
  type MatchFormInput,
  type MatchFormOptionsData,
} from "@/lib/matches"
import { MATCH_STATUS_OPTIONS } from "@/lib/tournaments"
import {
  createDashboardMatch,
  deleteDashboardMatch,
  updateDashboardMatch,
} from "@/app/dashboard/matches/actions"
import { cn } from "@/lib/utils"

interface MatchFormProps {
  mode: "create" | "edit"
  matchId?: string
  role: string
  options: MatchFormOptionsData
  initialData?: MatchFormInput
}

const emptyForm: MatchFormInput = {
  tournamentId: "",
  homeTeamId: "",
  awayTeamId: "",
  date: "",
  venue: "",
  round: "",
  status: "SCHEDULED",
  homeScore: null,
  awayScore: null,
  homeScoreDetail: "",
  awayScoreDetail: "",
  resultText: "",
  resultInfo: "",
  notes: "",
}

export default function MatchForm({ mode, matchId, role, options, initialData }: MatchFormProps) {
  const router = useRouter()
  const isEdit = mode === "edit"
  const canDelete = isEdit && ["ADMIN", "SUPER_ADMIN"].includes(role)

  const [formData, setFormData] = React.useState<MatchFormInput>({
    ...emptyForm,
    ...(initialData ?? {}),
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const teamsInTournament = React.useMemo(
    () => options.teams.filter((team) => team.tournamentId === formData.tournamentId),
    [options.teams, formData.tournamentId]
  )

  const homeTeam = options.teams.find((team) => team.id === formData.homeTeamId)
  const awayTeam = options.teams.find((team) => team.id === formData.awayTeamId)
  const tournament = options.tournaments.find((t) => t.id === formData.tournamentId)
  const chip = MATCH_STATUS_CHIP[formData.status] ?? { label: formData.status, status: "info" as const }

  const previewDate = parseIstDateTimeInput(formData.date)
  const hasBothScores = formData.homeScore !== null && formData.awayScore !== null

  const clearError = (name: string) => {
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const handleTournamentChange = (value: string) => {
    setFormData((prev) => {
      const keepHome = options.teams.some(
        (team) => team.id === prev.homeTeamId && team.tournamentId === value
      )
      const keepAway = options.teams.some(
        (team) => team.id === prev.awayTeamId && team.tournamentId === value
      )
      return {
        ...prev,
        tournamentId: value,
        homeTeamId: keepHome ? prev.homeTeamId : "",
        awayTeamId: keepAway ? prev.awayTeamId : "",
      }
    })
    clearError("tournamentId")
  }

  const handleScoreChange = (field: "homeScore" | "awayScore", value: string) => {
    const next = value.trim() === "" ? null : Math.max(0, parseInt(value, 10) || 0)
    setFormData((prev) => ({ ...prev, [field]: Number.isNaN(next as number) ? null : next }))
    clearError(field)
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.tournamentId) newErrors.tournamentId = "Tournament is required"
    if (!formData.homeTeamId) newErrors.homeTeamId = "Home team is required"
    if (!formData.awayTeamId) newErrors.awayTeamId = "Away team is required"
    if (formData.homeTeamId && formData.homeTeamId === formData.awayTeamId) {
      newErrors.awayTeamId = "Choose two different teams"
    }
    if (!formData.date) newErrors.date = "Date and time is required"
    else if (!parseIstDateTimeInput(formData.date)) newErrors.date = "Enter a valid date and time"
    if (formData.venue.trim().length > 120) newErrors.venue = "Venue must be 120 characters or less"
    if (formData.round.trim().length > 60) newErrors.round = "Round must be 60 characters or less"
    if (formData.notes.trim().length > 1000) newErrors.notes = "Notes must be 1000 characters or less"
    if (formData.homeScoreDetail.trim().length > 24) {
      newErrors.homeScoreDetail = "Home detail must be 24 characters or less"
    }
    if (formData.awayScoreDetail.trim().length > 24) {
      newErrors.awayScoreDetail = "Away detail must be 24 characters or less"
    }
    if (formData.resultText.trim().length > 160) {
      newErrors.resultText = "Result line must be 160 characters or less"
    }
    if (formData.resultInfo.trim().length > 160) {
      newErrors.resultInfo = "Match info line must be 160 characters or less"
    }
    if (formData.homeScore !== null && (!Number.isInteger(formData.homeScore) || formData.homeScore < 0)) {
      newErrors.homeScore = "Score must be a whole number of 0 or more"
    }
    if (formData.awayScore !== null && (!Number.isInteger(formData.awayScore) || formData.awayScore < 0)) {
      newErrors.awayScore = "Score must be a whole number of 0 or more"
    }
    if (
      (formData.status === "LIVE" || formData.status === "COMPLETED") &&
      (formData.homeScore === null || formData.awayScore === null)
    ) {
      newErrors.homeScore = "Enter both scores for a live or completed match"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const payload: MatchFormInput = {
        ...formData,
        venue: formData.venue.trim(),
        round: formData.round.trim(),
        homeScoreDetail: formData.homeScoreDetail.trim(),
        awayScoreDetail: formData.awayScoreDetail.trim(),
        resultText: formData.resultText.trim(),
        resultInfo: formData.resultInfo.trim(),
        notes: formData.notes.trim(),
      }
      const result =
        isEdit && matchId
          ? await updateDashboardMatch(matchId, payload)
          : await createDashboardMatch(payload)

      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }

      toast({
        title: isEdit ? "Match updated" : "Match scheduled",
        description: `${homeTeam?.name ?? "Home team"} vs ${awayTeam?.name ?? "Away team"} has been ${
          isEdit ? "updated" : "added to the schedule"
        }.`,
      })
      router.push("/dashboard/matches")
      router.refresh()
    } catch (err) {
      console.error("[matches] Save failed:", err)
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!matchId) return
    setIsDeleting(true)
    try {
      const result = await deleteDashboardMatch(matchId)
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Match deleted", description: "The match has been removed from the schedule." })
      router.push("/dashboard/matches")
      router.refresh()
    } catch (err) {
      console.error("[matches] Delete failed:", err)
      toast({ title: "Error", description: "Could not delete the match. Please try again.", variant: "destructive" })
    } finally {
      setIsDeleting(false)
    }
  }

  const actionMessage = isDeleting
    ? "Deleting match..."
    : isEdit
      ? "Saving changes..."
      : "Scheduling match..."

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ActionLoader show={isSubmitting || isDeleting} message={actionMessage} />
      <PageHeader
        title={isEdit ? "Edit Match" : "Schedule Match"}
        description={
          isEdit
            ? "Update the fixture, status, and score"
            : "Add a new fixture between two teams of a tournament"
        }
        action={
          <Button variant="outline" asChild>
            <Link href="/dashboard/matches">
              <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
              Back to Matches
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Fixture */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Fixture
              </CardTitle>
              <CardDescription>Tournament and the two teams</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="tournamentId">Tournament *</Label>
                <Select value={formData.tournamentId} onValueChange={handleTournamentChange}>
                  <SelectTrigger
                    id="tournamentId"
                    className={cn(errors.tournamentId && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.tournamentId}
                  >
                    <SelectValue placeholder="Select tournament" />
                  </SelectTrigger>
                  <SelectContent>
                    {options.tournaments.map((opt) => (
                      <SelectItem key={opt.id} value={opt.id}>
                        {opt.name} ({opt.sportLabel})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.tournamentId && (
                  <p className="text-sm text-[var(--blocked)] mt-1">{errors.tournamentId}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="homeTeamId">Home Team *</Label>
                  <Select
                    value={formData.homeTeamId}
                    onValueChange={(v) => {
                      setFormData((prev) => ({ ...prev, homeTeamId: v }))
                      clearError("homeTeamId")
                    }}
                  >
                    <SelectTrigger
                      id="homeTeamId"
                      className={cn(errors.homeTeamId && "border-[var(--blocked)]")}
                      aria-invalid={!!errors.homeTeamId}
                    >
                      <SelectValue
                        placeholder={formData.tournamentId ? "Select home team" : "Select a tournament first"}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {teamsInTournament.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.homeTeamId && (
                    <p className="text-sm text-[var(--blocked)] mt-1">{errors.homeTeamId}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="awayTeamId">Away Team *</Label>
                  <Select
                    value={formData.awayTeamId}
                    onValueChange={(v) => {
                      setFormData((prev) => ({ ...prev, awayTeamId: v }))
                      clearError("awayTeamId")
                    }}
                  >
                    <SelectTrigger
                      id="awayTeamId"
                      className={cn(errors.awayTeamId && "border-[var(--blocked)]")}
                      aria-invalid={!!errors.awayTeamId}
                    >
                      <SelectValue
                        placeholder={formData.tournamentId ? "Select away team" : "Select a tournament first"}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {teamsInTournament.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.awayTeamId && (
                    <p className="text-sm text-[var(--blocked)] mt-1">{errors.awayTeamId}</p>
                  )}
                </div>
              </div>

              {formData.tournamentId && teamsInTournament.length < 2 && (
                <p className="text-sm text-[var(--warn)]">
                  This tournament needs at least 2 teams before you can schedule a match.
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="date">Date and Time (IST) *</Label>
                  <Input
                    id="date"
                    type="datetime-local"
                    value={formData.date}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, date: e.target.value }))
                      clearError("date")
                    }}
                    className={cn(errors.date && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.date}
                  />
                  {errors.date && <p className="text-sm text-[var(--blocked)] mt-1">{errors.date}</p>}
                </div>
                <div>
                  <Label htmlFor="round">Round</Label>
                  <Input
                    id="round"
                    value={formData.round}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, round: e.target.value }))
                      clearError("round")
                    }}
                    placeholder="e.g., Quarterfinal, Group A, Final"
                    maxLength={60}
                    className={cn(errors.round && "border-[var(--blocked)]")}
                  />
                  {errors.round && <p className="text-sm text-[var(--blocked)] mt-1">{errors.round}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="venue">Venue</Label>
                <Input
                  id="venue"
                  value={formData.venue}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, venue: e.target.value }))
                    clearError("venue")
                  }}
                  placeholder="e.g., Main Stadium"
                  maxLength={120}
                  className={cn(errors.venue && "border-[var(--blocked)]")}
                />
                {errors.venue && <p className="text-sm text-[var(--blocked)] mt-1">{errors.venue}</p>}
              </div>
            </CardContent>
          </Card>

          {/* Score and status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Score &amp; Status
              </CardTitle>
              <CardDescription>
                Set the match live with a score to show it on the live scoreboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid grid-cols-[1fr_1.2fr] gap-3">
                  <div>
                    <Label htmlFor="homeScore">Home Score</Label>
                    <Input
                      id="homeScore"
                      type="number"
                      min={0}
                      step={1}
                      value={formData.homeScore === null ? "" : String(formData.homeScore)}
                      onChange={(e) => handleScoreChange("homeScore", e.target.value)}
                      placeholder="-"
                      className={cn(errors.homeScore && "border-[var(--blocked)]")}
                      aria-invalid={!!errors.homeScore}
                    />
                    {errors.homeScore && (
                      <p className="text-sm text-[var(--blocked)] mt-1">{errors.homeScore}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="homeScoreDetail">Home detail</Label>
                    <Input
                      id="homeScoreDetail"
                      value={formData.homeScoreDetail}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, homeScoreDetail: e.target.value }))
                        clearError("homeScoreDetail")
                      }}
                      placeholder="e.g., 42.1"
                      maxLength={24}
                      className={cn(errors.homeScoreDetail && "border-[var(--blocked)]")}
                    />
                    {errors.homeScoreDetail && (
                      <p className="text-sm text-[var(--blocked)] mt-1">{errors.homeScoreDetail}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_1.2fr] gap-3">
                  <div>
                    <Label htmlFor="awayScore">Away Score</Label>
                    <Input
                      id="awayScore"
                      type="number"
                      min={0}
                      step={1}
                      value={formData.awayScore === null ? "" : String(formData.awayScore)}
                      onChange={(e) => handleScoreChange("awayScore", e.target.value)}
                      placeholder="-"
                      className={cn(errors.awayScore && "border-[var(--blocked)]")}
                      aria-invalid={!!errors.awayScore}
                    />
                    {errors.awayScore && (
                      <p className="text-sm text-[var(--blocked)] mt-1">{errors.awayScore}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="awayScoreDetail">Away detail</Label>
                    <Input
                      id="awayScoreDetail"
                      value={formData.awayScoreDetail}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, awayScoreDetail: e.target.value }))
                        clearError("awayScoreDetail")
                      }}
                      placeholder="e.g., 48.1"
                      maxLength={24}
                      className={cn(errors.awayScoreDetail && "border-[var(--blocked)]")}
                    />
                    {errors.awayScoreDetail && (
                      <p className="text-sm text-[var(--blocked)] mt-1">{errors.awayScoreDetail}</p>
                    )}
                  </div>
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, status: v }))}
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {MATCH_STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="resultText">Result line</Label>
                  <Input
                    id="resultText"
                    value={formData.resultText}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, resultText: e.target.value }))
                      clearError("resultText")
                    }}
                    placeholder="e.g., IND won by 22 runs"
                    maxLength={160}
                    className={cn(errors.resultText && "border-[var(--blocked)]")}
                  />
                  {errors.resultText && (
                    <p className="text-sm text-[var(--blocked)] mt-1">{errors.resultText}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="resultInfo">Match info line</Label>
                  <Input
                    id="resultInfo"
                    value={formData.resultInfo}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, resultInfo: e.target.value }))
                      clearError("resultInfo")
                    }}
                    placeholder="e.g., ODI 5 of 5 (IND wins 3-1)"
                    maxLength={160}
                    className={cn(errors.resultInfo && "border-[var(--blocked)]")}
                  />
                  {errors.resultInfo && (
                    <p className="text-sm text-[var(--blocked)] mt-1">{errors.resultInfo}</p>
                  )}
                </div>
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                Live and Completed matches need both scores. Leave scores empty for a scheduled match.
                The result line and match info line show under the scores on the live score card.
              </p>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, notes: e.target.value }))
                    clearError("notes")
                  }}
                  placeholder="Optional notes for this match"
                  rows={3}
                  maxLength={1000}
                />
                {errors.notes && <p className="text-sm text-[var(--blocked)] mt-1">{errors.notes}</p>}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting || isDeleting}>
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSubmitting
                  ? isEdit
                    ? "Saving..."
                    : "Scheduling..."
                  : isEdit
                    ? "Save Changes"
                    : "Schedule Match"}
              </Button>
              <Button type="button" variant="outline" asChild className="w-full">
                <Link href="/dashboard/matches">
                  <X className="w-4 h-4 mr-2" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
              {canDelete && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive" className="w-full" disabled={isDeleting}>
                      <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                      {isDeleting ? "Deleting..." : "Delete Match"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete match</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this match? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => void handleDelete()}
                        className="bg-[var(--blocked)] hover:bg-[var(--blocked)]/90"
                      >
                        Delete Match
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Scorecard Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)] truncate">
                  {tournament?.name ?? "Tournament"}
                </span>
                <StatusChip status={chip.status} label={chip.label} size="sm" />
              </div>
              <p className="text-center font-heading text-base font-semibold text-[var(--text-primary)]">
                {homeTeam?.shortName || homeTeam?.name || "Home Team"}
                <span className="mx-2 font-normal text-[var(--text-muted)]">vs</span>
                {awayTeam?.shortName || awayTeam?.name || "Away Team"}
              </p>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <TeamBadge name={homeTeam?.name ?? "Home"} logo={homeTeam?.logo ?? null} size="sm" />
                    <span className="truncate text-sm text-[var(--text-primary)]">
                      {homeTeam?.name ?? "Home Team"}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block font-heading text-xl font-bold tabular-nums text-[var(--text-primary)]">
                      {hasBothScores ? formData.homeScore : "—"}
                    </span>
                    {hasBothScores && formData.homeScoreDetail.trim() && (
                      <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                        ({formData.homeScoreDetail.trim()})
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <TeamBadge name={awayTeam?.name ?? "Away"} logo={awayTeam?.logo ?? null} size="sm" />
                    <span className="truncate text-sm text-[var(--text-primary)]">
                      {awayTeam?.name ?? "Away Team"}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block font-heading text-xl font-bold tabular-nums text-[var(--text-primary)]">
                      {hasBothScores ? formData.awayScore : "—"}
                    </span>
                    {hasBothScores && formData.awayScoreDetail.trim() && (
                      <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                        ({formData.awayScoreDetail.trim()})
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {(formData.resultText.trim() || formData.resultInfo.trim()) && (
                <div className="space-y-0.5 text-center">
                  {formData.resultText.trim() && (
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {formData.resultText.trim()}
                    </p>
                  )}
                  {formData.resultInfo.trim() && (
                    <p className="caption text-[var(--text-muted)]">{formData.resultInfo.trim()}</p>
                  )}
                </div>
              )}
              <div className="space-y-1 border-t border-[var(--border)] pt-3 text-sm text-[var(--text-muted)]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  <span>{previewDate ? formatMatchDateTime(previewDate.toISOString()) : "Date and time"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span className="truncate">{formData.venue.trim() || "Venue"}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
