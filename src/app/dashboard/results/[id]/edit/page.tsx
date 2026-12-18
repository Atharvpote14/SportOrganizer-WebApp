"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { ArrowLeft, Save, Trash2, Calendar, Trophy, AlertTriangle, Eye, X } from "lucide-react"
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

const mockTournaments = [
  { id: "1", name: "Inter-College Football Championship 2025" },
  { id: "2", name: "Basketball League 2025" },
  { id: "3", name: "Cricket Premier Cup" },
  { id: "4", name: "Volleyball Championship" },
]

const mockMatches = [
  { id: "1", tournamentId: "1", match: "Riverside FC vs Lakeview United", round: "Quarterfinals" },
  { id: "2", tournamentId: "1", match: "Mountain Rangers vs Coastal FC", round: "Quarterfinals" },
  { id: "3", tournamentId: "1", match: "Riverside FC vs Mountain Rangers", round: "Semifinals" },
  { id: "4", tournamentId: "2", match: "City Eagles vs Valley Vipers", round: "Week 3" },
  { id: "5", tournamentId: "2", match: "City Eagles vs Downtown Lions", round: "Week 4" },
  { id: "6", tournamentId: "3", match: "Summit Strikers vs Peak Panthers", round: "Group A" },
  { id: "7", tournamentId: "4", match: "Net Ninjas vs Spike Squad", round: "Round 1" },
]

const resultStatusOptions = [
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending Review" },
  { value: "published", label: "Published" },
]

const roundOptions = [
  "Group Stage",
  "Round of 16",
  "Quarterfinals",
  "Semifinals",
  "Final",
  "3rd Place Match",
  "Week 1",
  "Week 2",
  "Week 3",
  "Week 4",
  "Playoffs",
]

// Mock result data for editing
const mockResult = {
  id: "1",
  tournamentId: "1",
  matchId: "1",
  customMatch: "",
  homeScore: 3,
  awayScore: 1,
  status: "published",
  round: "Quarterfinals",
  date: "2025-03-15T15:00:00",
  notes: "Exciting match with 3 goals in the second half. Riverside FC dominated possession.",
  isPublic: true,
  homeExtraTime: 0,
  awayExtraTime: 0,
  homePenalties: 0,
  awayPenalties: 0,
  hasExtraTime: false,
  hasPenalties: false,
  createdAt: "2025-03-15T17:30:00Z",
  updatedAt: "2025-03-15T18:00:00Z",
  publishedAt: "2025-03-15T18:00:00Z",
  publishedBy: "Admin User",
}

export default function EditResultPage() {
  const router = useRouter()
  const params = useParams()
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const [formData, setFormData] = React.useState({
    tournamentId: mockResult.tournamentId,
    matchId: mockResult.matchId,
    customMatch: mockResult.customMatch,
    homeScore: mockResult.homeScore.toString(),
    awayScore: mockResult.awayScore.toString(),
    status: mockResult.status,
    round: mockResult.round,
    date: mockResult.date,
    notes: mockResult.notes,
    isPublic: mockResult.isPublic,
    homeExtraTime: mockResult.homeExtraTime,
    awayExtraTime: mockResult.awayExtraTime,
    homePenalties: mockResult.homePenalties.toString(),
    awayPenalties: mockResult.awayPenalties.toString(),
    hasExtraTime: mockResult.hasExtraTime,
    hasPenalties: mockResult.hasPenalties,
  })

  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [filteredMatches, setFilteredMatches] = React.useState(mockMatches.filter(m => m.tournamentId === mockResult.tournamentId))

  React.useEffect(() => {
    if (formData.tournamentId) {
      setFilteredMatches(mockMatches.filter(m => m.tournamentId === formData.tournamentId))
      if (formData.matchId && !filteredMatches.find(m => m.id === formData.matchId)) {
        setFormData(prev => ({ ...prev, matchId: "", customMatch: "" }))
      }
    } else {
      setFilteredMatches(mockMatches)
    }
  }, [formData.tournamentId, filteredMatches])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.tournamentId) newErrors.tournamentId = "Tournament is required"
    if (!formData.matchId && !formData.customMatch.trim()) newErrors.matchId = "Select a match or enter a custom match name"
    if (formData.homeScore === "") newErrors.homeScore = "Home score is required"
    else if (isNaN(Number(formData.homeScore)) || Number(formData.homeScore) < 0) newErrors.homeScore = "Invalid home score"
    if (formData.awayScore === "") newErrors.awayScore = "Away score is required"
    else if (isNaN(Number(formData.awayScore)) || Number(formData.awayScore) < 0) newErrors.awayScore = "Invalid away score"
    if (!formData.round) newErrors.round = "Round/Stage is required"
    if (!formData.date) newErrors.date = "Match date is required"
    if (formData.hasPenalties && (formData.homePenalties === "" || formData.awayPenalties === "")) {
      newErrors.penalties = "Both penalty scores are required when penalties are enabled"
    }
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
      const matchName = formData.matchId
        ? mockMatches.find(m => m.id === formData.matchId)?.match
        : formData.customMatch
      toast({ title: "Result updated", description: `${matchName} result has been updated.` })
      router.push("/dashboard/results")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to update result. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast({ title: "Result deleted", description: "The match result has been permanently removed." })
      router.push("/dashboard/results")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to delete result. Please try again.", variant: "destructive" })
    } finally {
      setIsDeleting(false)
    }
  }

  const tournamentName = mockTournaments.find(t => t.id === formData.tournamentId)?.name
  const matchName = formData.matchId
    ? mockMatches.find(m => m.id === formData.matchId)?.match
    : formData.customMatch

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Edit Match Result"
        description={`Editing ${matchName || "match"} result`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/matches/${params.id}/result`} title="View public result">
                <Eye className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/results">
                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                Back to Results
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tournament & Match Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Match Selection
              </CardTitle>
              <CardDescription>Select tournament and match, or enter a custom match</CardDescription>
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

              <div>
                <Label htmlFor="matchId">Existing Match</Label>
                <Select value={formData.matchId} onValueChange={v => setFormData(prev => ({ ...prev, matchId: v, customMatch: "" }))}>
                  <SelectTrigger id="matchId" disabled={!formData.tournamentId}>
                    <SelectValue placeholder={formData.tournamentId ? "Select match" : "Select tournament first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredMatches.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.match} ({opt.round})</SelectItem>)}
                  </SelectContent>
                </Select>
                <p className="text-sm text-[var(--text-muted)] mt-1">Or enter a custom match below</p>
              </div>

              <div>
                <Label htmlFor="customMatch">Custom Match Name</Label>
                <Input
                  id="customMatch"
                  name="customMatch"
                  value={formData.customMatch}
                  onChange={handleChange}
                  placeholder="e.g., Team A vs Team B"
                  className={cn(errors.matchId && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.matchId}
                />
                {errors.matchId && <p className="text-sm text-[var(--blocked)] mt-1">{errors.matchId}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="round">Round/Stage *</Label>
                  <Select value={formData.round} onValueChange={v => setFormData(prev => ({ ...prev, round: v }))}>
                    <SelectTrigger id="round">
                      <SelectValue placeholder="Select round" />
                    </SelectTrigger>
                    <SelectContent>
                      {roundOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {errors.round && <p className="text-sm text-[var(--blocked)] mt-1">{errors.round}</p>}
                </div>
                <div>
                  <Label htmlFor="date">Match Date *</Label>
                  <Input
                    id="date"
                    name="date"
                    type="datetime-local"
                    value={formData.date}
                    onChange={handleChange}
                    className={cn(errors.date && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.date}
                  />
                  {errors.date && <p className="text-sm text-[var(--blocked)] mt-1">{errors.date}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Scores */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Match Scores
              </CardTitle>
              <CardDescription>Enter the final scores for both teams</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="homeScore">Home Team Score *</Label>
                  <Input
                    id="homeScore"
                    name="homeScore"
                    type="number"
                    min="0"
                    value={formData.homeScore}
                    onChange={handleChange}
                    placeholder="0"
                    className={cn("text-2xl text-center font-bold", errors.homeScore && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.homeScore}
                  />
                  {errors.homeScore && <p className="text-sm text-[var(--blocked)] mt-1">{errors.homeScore}</p>}
                </div>
                <div>
                  <Label htmlFor="awayScore">Away Team Score *</Label>
                  <Input
                    id="awayScore"
                    name="awayScore"
                    type="number"
                    min="0"
                    value={formData.awayScore}
                    onChange={handleChange}
                    placeholder="0"
                    className={cn("text-2xl text-center font-bold", errors.awayScore && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.awayScore}
                  />
                  {errors.awayScore && <p className="text-sm text-[var(--blocked)] mt-1">{errors.awayScore}</p>}
                </div>
              </div>

              {/* Extra Time */}
              <div className="flex items-center gap-3">
                <Switch
                  id="hasExtraTime"
                  name="hasExtraTime"
                  checked={formData.hasExtraTime}
                  onChange={e => setFormData(prev => ({ ...prev, hasExtraTime: e.target.checked }))}
                />
                <Label htmlFor="hasExtraTime" className="cursor-pointer">Match went to extra time</Label>
              </div>

              {formData.hasExtraTime && (
                <div className="grid gap-4 sm:grid-cols-2 pl-6 border-l-2 border-[var(--border)] ml-2">
                  <div>
                    <Label htmlFor="homeExtraTime">Home Team Extra Time Score</Label>
                    <Input
                      id="homeExtraTime"
                      name="homeExtraTime"
                      type="number"
                      min="0"
                      value={formData.homeExtraTime}
                      onChange={handleChange}
                      placeholder="0"
                      className="text-xl text-center font-bold"
                    />
                  </div>
                  <div>
                    <Label htmlFor="awayExtraTime">Away Team Extra Time Score</Label>
                    <Input
                      id="awayExtraTime"
                      name="awayExtraTime"
                      type="number"
                      min="0"
                      value={formData.awayExtraTime}
                      onChange={handleChange}
                      placeholder="0"
                      className="text-xl text-center font-bold"
                    />
                  </div>
                </div>
              )}

              {/* Penalties */}
              <div className="flex items-center gap-3">
                <Switch
                  id="hasPenalties"
                  name="hasPenalties"
                  checked={formData.hasPenalties}
                  onChange={e => setFormData(prev => ({ ...prev, hasPenalties: e.target.checked }))}
                />
                <Label htmlFor="hasPenalties" className="cursor-pointer">Match decided by penalties</Label>
              </div>

              {formData.hasPenalties && (
                <div className="grid gap-4 sm:grid-cols-2 pl-6 border-l-2 border-[var(--border)] ml-2">
                  <div>
                    <Label htmlFor="homePenalties">Home Team Penalties *</Label>
                    <Input
                      id="homePenalties"
                      name="homePenalties"
                      type="number"
                      min="0"
                      value={formData.homePenalties}
                      onChange={handleChange}
                      placeholder="0"
                      className={cn("text-xl text-center font-bold", errors.penalties && "border-[var(--blocked)]")}
                      aria-invalid={!!errors.penalties}
                    />
                    {errors.penalties && <p className="text-sm text-[var(--blocked)] mt-1">{errors.penalties}</p>}
                  </div>
                  <div>
                    <Label htmlFor="awayPenalties">Away Team Penalties *</Label>
                    <Input
                      id="awayPenalties"
                      name="awayPenalties"
                      type="number"
                      min="0"
                      value={formData.awayPenalties}
                      onChange={handleChange}
                      placeholder="0"
                      className={cn("text-xl text-center font-bold", errors.penalties && "border-[var(--blocked)]")}
                      aria-invalid={!!errors.penalties}
                    />
                    {errors.penalties && <p className="text-sm text-[var(--blocked)] mt-1">{errors.penalties}</p>}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status & Visibility */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[var(--warn)]" aria-hidden="true" />
                Status & Visibility
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="status">Result Status *</Label>
                <Select value={formData.status} onValueChange={v => setFormData(prev => ({ ...prev, status: v }))}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {resultStatusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  id="isPublic"
                  name="isPublic"
                  checked={formData.isPublic}
                  onChange={e => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
                />
                <Label htmlFor="isPublic" className="cursor-pointer">Make result publicly visible</Label>
              </div>

              <div>
                <Label htmlFor="notes">Notes (Internal)</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Internal notes, referee comments, weather conditions, etc."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card className="bg-[var(--bgsunk)]/50">
            <CardHeader>
              <CardTitle>Result Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              <div>
                <p className="text-[var(--text-muted)]">Created</p>
                <p className="font-mono text-[var(--text-primary)]">{new Date(mockResult.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Last Updated</p>
                <p className="font-mono text-[var(--text-primary)]">{new Date(mockResult.updatedAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Result ID</p>
                <p className="font-mono text-[var(--text-primary)]">{mockResult.id}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Tournament</p>
                <p className="text-[var(--text-primary)]">{tournamentName}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Published At</p>
                <p className="font-mono text-[var(--text-primary)]">{mockResult.publishedAt ? new Date(mockResult.publishedAt).toLocaleString() : "Not published"}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Published By</p>
                <p className="font-mono text-[var(--text-primary)]">{mockResult.publishedBy || "N/A"}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="text-[var(--text-muted)]">Match</p>
                <p className="text-[var(--text-primary)]">{matchName || "Custom match"}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="text-[var(--text-muted)]">Round</p>
                <p className="text-[var(--text-primary)]">{formData.round}</p>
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
                <Link href="/dashboard/results">
                  <X className="w-4 h-4 mr-2" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full" disabled={isDeleting}>
                    <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                    {isDeleting ? "Deleting..." : "Delete Result"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete match result</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this result? This action cannot be undone. All result data will be permanently removed.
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
              <CardTitle>Result Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="font-heading text-xl font-bold text-[var(--text-primary)]">{matchName || "Match Name"}</p>
                <p className="text-[var(--text-muted)]">{tournamentName || "Select tournament"}</p>
                <StatusChip variant={formData.status === "published" ? "ready" : formData.status === "draft" ? "waiting" : "info"} size="sm" className="mx-auto mt-2">
                  {resultStatusOptions.find(s => s.value === formData.status)?.label}
                </StatusChip>
              </div>

              <div className="pt-4 border-t border-[var(--border)] space-y-3">
                <div className="flex items-center justify-center gap-4">
                  <div className="text-center">
                    <p className="text-[var(--text-muted)] text-sm">Home</p>
                    <p className="font-heading text-3xl font-bold text-[var(--text-primary)]">{formData.homeScore || "-"}</p>
                    {formData.hasExtraTime && formData.homeExtraTime > 0 && (
                      <p className="text-xs text-[var(--accent)]">ET: {formData.homeExtraTime}</p>
                    )}
                    {formData.hasPenalties && (
                      <p className="text-xs text-[var(--ready)]">PEN: {formData.homePenalties}</p>
                    )}
                  </div>
                  <span className="font-heading text-3xl font-bold text-[var(--text-secondary)]">-</span>
                  <div className="text-center">
                    <p className="text-[var(--text-muted)] text-sm">Away</p>
                    <p className="font-heading text-3xl font-bold text-[var(--text-primary)]">{formData.awayScore || "-"}</p>
                    {formData.hasExtraTime && formData.awayExtraTime > 0 && (
                      <p className="text-xs text-[var(--accent)]">ET: {formData.awayExtraTime}</p>
                    )}
                    {formData.hasPenalties && (
                      <p className="text-xs text-[var(--ready)]">PEN: {formData.awayPenalties}</p>
                    )}
                  </div>
                </div>

                <div className="text-center text-sm text-[var(--text-muted)]">
                  <p>{formData.round || "Round"}</p>
                  <p>{formData.date ? new Date(formData.date).toLocaleString() : "Date not set"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
            <CardContent className="pt-6">
              <AlertTriangle className="w-5 h-5 text-[var(--warn)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm text-center text-[var(--text-secondary)]">
                Draft results are only visible to organizers. Published results will be visible to all participants and on public pages.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}