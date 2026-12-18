"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Trophy,
  Users,
  AlertTriangle,
  Edit,
  X,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip } from "@/components/ui/status-chip"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"

const matchStatusOptions = [
  { value: "scheduled", label: "Scheduled" },
  { value: "live", label: "Live" },
  { value: "completed", label: "Completed" },
  { value: "postponed", label: "Postponed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "forfeited", label: "Forfeited" },
]

const roundOptions = [
  { value: "group_a", label: "Group A" },
  { value: "group_b", label: "Group B" },
  { value: "group_c", label: "Group C" },
  { value: "group_d", label: "Group D" },
  { value: "round_16", label: "Round of 16" },
  { value: "quarter_final", label: "Quarter Final" },
  { value: "semi_final", label: "Semi Final" },
  { value: "final", label: "Final" },
  { value: "third_place", label: "Third Place Match" },
  { value: "league", label: "League Match" },
]

// Mock data
const mockTournaments = [
  { id: "1", name: "Inter-College Football Championship 2025" },
  { id: "2", name: "Basketball League 2025" },
  { id: "3", name: "Cricket Premier Cup" },
]

const mockTeams = [
  { id: "1", name: "Riverside FC", tournamentId: "1" },
  { id: "2", name: "Lakeview United", tournamentId: "1" },
  { id: "3", name: "Mountain Rangers", tournamentId: "1" },
  { id: "4", name: "Coastal FC", tournamentId: "1" },
  { id: "5", name: "City Eagles", tournamentId: "2" },
  { id: "6", name: "Valley Vipers", tournamentId: "2" },
  { id: "7", name: "Desert Falcons", tournamentId: "3" },
  { id: "8", name: "Ocean Warriors", tournamentId: "3" },
]

// Mock match data for editing
const mockMatch = {
  id: "1",
  tournamentId: "1",
  team1Id: "1",
  team2Id: "2",
  round: "group_a",
  matchNumber: 1,
  status: "scheduled",
  scheduledDate: "2025-08-15",
  scheduledTime: "18:00",
  venue: "Main Stadium, Field 1",
  notes: "Opening match of the tournament. Referee: John Smith",
  isPublic: true,
  homeTeamScore: 0,
  awayTeamScore: 0,
  extraTime: false,
  penalties: false,
  homeTeamPenalties: 0,
  awayTeamPenalties: 0,
  createdAt: "2025-07-01T10:00:00Z",
  updatedAt: "2025-07-15T14:30:00Z",
}

export default function EditMatchPage() {
  const router = useRouter()
  const params = useParams()
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [showScores, setShowScores] = React.useState(mockMatch.status === "completed")

  const [formData, setFormData] = React.useState({
    tournamentId: mockMatch.tournamentId,
    team1Id: mockMatch.team1Id,
    team2Id: mockMatch.team2Id,
    round: mockMatch.round,
    matchNumber: mockMatch.matchNumber,
    status: mockMatch.status,
    scheduledDate: mockMatch.scheduledDate,
    scheduledTime: mockMatch.scheduledTime,
    venue: mockMatch.venue,
    notes: mockMatch.notes,
    isPublic: mockMatch.isPublic,
    homeTeamScore: mockMatch.homeTeamScore,
    awayTeamScore: mockMatch.awayTeamScore,
    extraTime: mockMatch.extraTime,
    penalties: mockMatch.penalties,
    homeTeamPenalties: mockMatch.homeTeamPenalties,
    awayTeamPenalties: mockMatch.awayTeamPenalties,
  })

  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [filteredTeams, setFilteredTeams] = React.useState(mockTeams.filter(t => t.tournamentId === mockMatch.tournamentId))

  React.useEffect(() => {
    if (formData.tournamentId) {
      setFilteredTeams(mockTeams.filter(t => t.tournamentId === formData.tournamentId))
      if (formData.team1Id && !filteredTeams.find(t => t.id === formData.team1Id)) {
        setFormData(prev => ({ ...prev, team1Id: "" }))
      }
      if (formData.team2Id && !filteredTeams.find(t => t.id === formData.team2Id)) {
        setFormData(prev => ({ ...prev, team2Id: "" }))
      }
    } else {
      setFilteredTeams(mockTeams)
    }
  }, [formData.tournamentId, filteredTeams])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.tournamentId) newErrors.tournamentId = "Tournament is required"
    if (!formData.team1Id) newErrors.team1Id = "Home team is required"
    if (!formData.team2Id) newErrors.team2Id = "Away team is required"
    if (formData.team1Id && formData.team1Id === formData.team2Id) newErrors.team2Id = "Teams must be different"
    if (!formData.scheduledDate) newErrors.scheduledDate = "Match date is required"
    if (!formData.scheduledTime) newErrors.scheduledTime = "Match time is required"
    if (!formData.venue.trim()) newErrors.venue = "Venue is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === "number") {
      setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }))
    } else if (type === "checkbox") {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      const team1 = mockTeams.find(t => t.id === formData.team1Id)
      const team2 = mockTeams.find(t => t.id === formData.team2Id)
      toast({ title: "Match updated", description: `${team1?.name} vs ${team2?.name} has been updated.` })
      router.push("/dashboard/matches")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to update match. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast({ title: "Match deleted", description: "The match has been permanently removed." })
      router.push("/dashboard/matches")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to delete match. Please try again.", variant: "destructive" })
    } finally {
      setIsDeleting(false)
    }
  }

  const team1Name = mockTeams.find(t => t.id === formData.team1Id)?.name
  const team2Name = mockTeams.find(t => t.id === formData.team2Id)?.name
  const tournamentName = mockTournaments.find(t => t.id === formData.tournamentId)?.name

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Edit Match"
        description={`Editing ${team1Name || "Home Team"} vs ${team2Name || "Away Team"}`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/dashboard/matches/${params.id}`} title="View match">
                <Eye className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/matches">
                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                Back to Matches
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tournament Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Tournament & Teams
              </CardTitle>
              <CardDescription>Modify tournament and competing teams</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="tournamentId">Tournament *</Label>
                <Select value={formData.tournamentId} onValueChange={v => setFormData(prev => ({ ...prev, tournamentId: v }))}>
                  <SelectTrigger id="tournamentId">
                    <SelectValue placeholder="Select tournament" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockTournaments.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                {errors.tournamentId && <p className="text-sm text-[var(--blocked)] mt-1">{errors.tournamentId}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="team1Id">Home Team *</Label>
                  <Select value={formData.team1Id} onValueChange={v => setFormData(prev => ({ ...prev, team1Id: v }))}>
                    <SelectTrigger id="team1Id" disabled={!formData.tournamentId}>
                      <SelectValue placeholder={formData.tournamentId ? "Select home team" : "Select tournament first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredTeams.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {errors.team1Id && <p className="text-sm text-[var(--blocked)] mt-1">{errors.team1Id}</p>}
                </div>
                <div>
                  <Label htmlFor="team2Id">Away Team *</Label>
                  <Select value={formData.team2Id} onValueChange={v => setFormData(prev => ({ ...prev, team2Id: v }))}>
                    <SelectTrigger id="team2Id" disabled={!formData.tournamentId}>
                      <SelectValue placeholder={formData.tournamentId ? "Select away team" : "Select tournament first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredTeams.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {errors.team2Id && <p className="text-sm text-[var(--blocked)] mt-1">{errors.team2Id}</p>}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="round">Round / Stage *</Label>
                  <Select value={formData.round} onValueChange={v => setFormData(prev => ({ ...prev, round: v }))}>
                    <SelectTrigger id="round">
                      <SelectValue placeholder="Select round" />
                    </SelectTrigger>
                    <SelectContent>
                      {roundOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="matchNumber">Match Number</Label>
                  <Input
                    id="matchNumber"
                    name="matchNumber"
                    type="number"
                    min="1"
                    value={formData.matchNumber}
                    onChange={handleChange}
                    placeholder="1"
                  />
                </div>
                <div>
                  <Label htmlFor="status">Status *</Label>
                  <Select value={formData.status} onValueChange={v => setFormData(prev => ({ ...prev, status: v }))}>
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {matchStatusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Schedule & Venue */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Schedule & Venue
              </CardTitle>
              <CardDescription>Update date, time, and location details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="scheduledDate">Match Date *</Label>
                  <Input
                    id="scheduledDate"
                    name="scheduledDate"
                    type="date"
                    value={formData.scheduledDate}
                    onChange={handleChange}
                    className={cn(errors.scheduledDate && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.scheduledDate}
                  />
                  {errors.scheduledDate && <p className="text-sm text-[var(--blocked)] mt-1">{errors.scheduledDate}</p>}
                </div>
                <div>
                  <Label htmlFor="scheduledTime">Match Time *</Label>
                  <Input
                    id="scheduledTime"
                    name="scheduledTime"
                    type="time"
                    value={formData.scheduledTime}
                    onChange={handleChange}
                    className={cn(errors.scheduledTime && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.scheduledTime}
                  />
                  {errors.scheduledTime && <p className="text-sm text-[var(--blocked)] mt-1">{errors.scheduledTime}</p>}
                </div>
              </div>
              <div>
                <Label htmlFor="venue">Venue *</Label>
                <Input
                  id="venue"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  placeholder="e.g., Main Stadium, Field 1"
                  className={cn(errors.venue && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.venue}
                />
                {errors.venue && <p className="text-sm text-[var(--blocked)] mt-1">{errors.venue}</p>}
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Additional notes, referee info, special instructions, etc."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Match Result */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Match Result
              </CardTitle>
              <CardDescription>Enter or update scores for completed matches</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Switch
                  id="showScores"
                  name="showScores"
                  checked={showScores}
                  onChange={e => {
                    setShowScores(e.target.checked)
                    setFormData(prev => ({ ...prev, status: e.target.checked ? "completed" : "scheduled" }))
                  }}
                />
                <Label htmlFor="showScores" className="cursor-pointer">
                  Mark as completed and enter scores
                </Label>
              </div>
              {showScores && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="homeTeamScore">Home Team Score *</Label>
                      <Input
                        id="homeTeamScore"
                        name="homeTeamScore"
                        type="number"
                        min="0"
                        value={formData.homeTeamScore}
                        onChange={handleChange}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="awayTeamScore">Away Team Score *</Label>
                      <Input
                        id="awayTeamScore"
                        name="awayTeamScore"
                        type="number"
                        min="0"
                        value={formData.awayTeamScore}
                        onChange={handleChange}
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch
                      id="extraTime"
                      name="extraTime"
                      checked={formData.extraTime}
                      onChange={e => setFormData(prev => ({ ...prev, extraTime: e.target.checked }))}
                    />
                    <Label htmlFor="extraTime" className="cursor-pointer">
                      Match went to extra time
                    </Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch
                      id="penalties"
                      name="penalties"
                      checked={formData.penalties}
                      onChange={e => setFormData(prev => ({ ...prev, penalties: e.target.checked }))}
                      disabled={!formData.extraTime}
                    />
                    <Label htmlFor="penalties" className={cn("cursor-pointer", !formData.extraTime && "opacity-50")}>
                      Decided by penalties
                    </Label>
                  </div>
                  {formData.penalties && (
                    <div className="grid gap-4 sm:grid-cols-2 pt-4 border-t border-[var(--border)]">
                      <div>
                        <Label htmlFor="homeTeamPenalties">Home Team Penalties</Label>
                        <Input
                          id="homeTeamPenalties"
                          name="homeTeamPenalties"
                          type="number"
                          min="0"
                          value={formData.homeTeamPenalties}
                          onChange={handleChange}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <Label htmlFor="awayTeamPenalties">Away Team Penalties</Label>
                        <Input
                          id="awayTeamPenalties"
                          name="awayTeamPenalties"
                          type="number"
                          min="0"
                          value={formData.awayTeamPenalties}
                          onChange={handleChange}
                          placeholder="0"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Visibility */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Visibility
              </CardTitle>
              <CardDescription>Control who can see this match</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Switch
                  id="isPublic"
                  name="isPublic"
                  checked={formData.isPublic}
                  onChange={e => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
                />
                <Label htmlFor="isPublic" className="cursor-pointer">
                  Make match publicly visible
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card className="bg-[var(--bgsunk)]/50">
            <CardHeader>
              <CardTitle>Match Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-[var(--text-muted)]">Created</p>
                <p className="font-mono text-[var(--text-primary)]">{new Date(mockMatch.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Last Updated</p>
                <p className="font-mono text-[var(--text-primary)]">{new Date(mockMatch.updatedAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Match ID</p>
                <p className="font-mono text-[var(--text-primary)]">{mockMatch.id}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Tournament</p>
                <p className="text-[var(--text-primary)]">{tournamentName}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Actions & Preview */}
        <div className="space-y-6">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
              <Button type="button" variant="outline" asChild className="w-full">
                <Link href="/dashboard/matches">
                  <X className="w-4 h-4 mr-2" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full" disabled={isDeleting}>
                    <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                    {isDeleting ? "Deleting..." : "Delete Match"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete match</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this match? This action cannot be undone. All match data, scores, and statistics will be permanently removed.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Match Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-center">
                <p className="font-medium text-[var(--text-primary)]">{team1Name || "Home Team"}</p>
                <p className="text-[var(--ready)] font-heading text-2xl font-bold my-2">vs</p>
                <p className="font-medium text-[var(--text-primary)]">{team2Name || "Away Team"}</p>
              </div>
              {showScores && (
                <div className="text-center">
                  <p className="font-heading text-3xl font-bold text-[var(--text-primary)]">
                    {formData.homeTeamScore} - {formData.awayTeamScore}
                  </p>
                  {formData.extraTime && (
                    <p className="text-xs text-[var(--text-muted)] uppercase tracking-wide">After Extra Time</p>
                  )}
                  {formData.penalties && (
                    <p className="text-xs text-[var(--ready)] uppercase tracking-wide">
                      {formData.homeTeamPenalties} - {formData.awayTeamPenalties} (penalties)
                    </p>
                  )}
                </div>
              )}
              <div className="pt-4 border-t border-[var(--border)] space-y-2 text-sm text-[var(--text-muted)]">
                <div className="flex items-center gap-2 justify-center">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  {formData.scheduledDate ? new Date(formData.scheduledDate).toLocaleDateString() : "Select date"}
                </div>
                <div className="flex items-center gap-2 justify-center">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  {formData.scheduledTime || "Select time"}
                </div>
                <div className="flex items-center gap-2 justify-center">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  {formData.venue || "Select venue"}
                </div>
                <div className="flex items-center gap-2 justify-center">
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  {roundOptions.find(r => r.value === formData.round)?.label || "Select round"}
                </div>
                <div className="flex items-center gap-2 justify-center">
                  <StatusChip variant={formData.status === "completed" ? "ready" : formData.status === "live" ? "waiting" : formData.status === "cancelled" || formData.status === "forfeited" ? "blocked" : "info"} size="sm">
                    {matchStatusOptions.find(s => s.value === formData.status)?.label}
                  </StatusChip>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
            <CardContent className="pt-6">
              <AlertTriangle className="w-5 h-5 text-[var(--warn)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm text-center text-[var(--text-secondary)]">
                Changing date/time/venue after teams have been notified requires at least 24 hours notice. Score changes for completed matches should only be made for corrections.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}

// Need to import Eye icon
import { Eye } from "lucide-react"