"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { ArrowLeft, Save, X, Trash2, Trophy, AlertTriangle, Users, Calendar, Clock } from "lucide-react"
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

const mockTeams = [
  { id: "1", name: "Riverside FC", tournamentId: "1" },
  { id: "2", name: "Lakeview United", tournamentId: "1" },
  { id: "3", name: "Mountain Rangers", tournamentId: "1" },
  { id: "4", name: "Coastal FC", tournamentId: "1" },
  { id: "5", name: "City Eagles", tournamentId: "2" },
  { id: "6", name: "Valley Vipers", tournamentId: "2" },
  { id: "7", name: "Downtown Lions", tournamentId: "2" },
  { id: "8", name: "Summit Strikers", tournamentId: "3" },
  { id: "9", name: "Peak Panthers", tournamentId: "3" },
  { id: "10", name: "Net Ninjas", tournamentId: "4" },
  { id: "11", name: "Spike Squad", tournamentId: "4" },
]

const standingStatusOptions = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "final", label: "Final (Locked)" },
]

// Mock standing data - in real app this would come from the database
const mockStanding = {
  id: "1",
  tournamentId: "1",
  teamId: "1",
  position: 1,
  played: 10,
  won: 7,
  drawn: 2,
  lost: 1,
  gf: 22,
  ga: 8,
  gd: 14,
  points: 23,
  status: "published",
  notes: "Top of the table, strong form",
  createdAt: new Date("2025-01-15"),
  updatedAt: new Date("2025-03-20"),
  publishedAt: new Date("2025-03-20"),
  publishedBy: "Organizer User",
}

export default function EditStandingPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [filteredTeams, setFilteredTeams] = React.useState<typeof mockTeams>([])

  const [formData, setFormData] = React.useState({
    tournamentId: mockStanding.tournamentId,
    teamId: mockStanding.teamId,
    position: mockStanding.position,
    played: mockStanding.played,
    won: mockStanding.won,
    drawn: mockStanding.drawn,
    lost: mockStanding.lost,
    gf: mockStanding.gf,
    ga: mockStanding.ga,
    gd: mockStanding.gd,
    points: mockStanding.points,
    status: mockStanding.status,
    notes: mockStanding.notes,
  })

  const [errors, setErrors] = React.useState<Record<string, string>>({})

  React.useEffect(() => {
    if (formData.tournamentId) {
      setFilteredTeams(mockTeams.filter(t => t.tournamentId === formData.tournamentId))
      if (formData.teamId && !filteredTeams.find(t => t.id === formData.teamId)) {
        setFormData(prev => ({ ...prev, teamId: "" }))
      }
    } else {
      setFilteredTeams(mockTeams)
    }
  }, [formData.tournamentId, filteredTeams])

  // Auto-calculate GD and Points
  React.useEffect(() => {
    const gd = formData.gf - formData.ga
    const points = formData.won * 3 + formData.drawn * 1
    setFormData(prev => ({
      ...prev,
      gd,
      points,
    }))
  }, [formData.gf, formData.ga, formData.won, formData.drawn])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.tournamentId) newErrors.tournamentId = "Tournament is required"
    if (!formData.teamId) newErrors.teamId = "Team is required"
    if (formData.position < 1) newErrors.position = "Position must be at least 1"
    if (formData.played < 0) newErrors.played = "Played cannot be negative"
    if (formData.won < 0) newErrors.won = "Won cannot be negative"
    if (formData.drawn < 0) newErrors.drawn = "Drawn cannot be negative"
    if (formData.lost < 0) newErrors.lost = "Lost cannot be negative"
    if (formData.won + formData.drawn + formData.lost !== formData.played) {
      newErrors.played = "W + D + L must equal Played"
    }
    if (formData.gf < 0) newErrors.gf = "Goals for cannot be negative"
    if (formData.ga < 0) newErrors.ga = "Goals against cannot be negative"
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
      const teamName = mockTeams.find(t => t.id === formData.teamId)?.name
      toast({ title: "Standing updated", description: `${teamName} standing has been updated.` })
      router.push("/dashboard/standings")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to update standing. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast({ title: "Standing deleted", description: "The standing has been permanently removed." })
      router.push("/dashboard/standings")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to delete standing. Please try again.", variant: "destructive" })
    } finally {
      setIsDeleting(false)
    }
  }

  const tournamentName = mockTournaments.find(t => t.id === formData.tournamentId)?.name
  const teamName = mockTeams.find(t => t.id === formData.teamId)?.name

  const isFinal = mockStanding.status === "final"

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Edit Standing"
        description={`Modify standing for ${teamName || "team"}`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/standings">
                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                Back to Standings
              </Link>
            </Button>
            {isFinal ? null : (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete standing</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this standing record? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
                      {isDeleting ? "Deleting..." : "Delete"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        }
      />

      {isFinal && (
        <Card className="border-[var(--blocked)]/30 bg-[var(--blocked-10)]/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-[var(--blocked)]" aria-hidden="true" />
              <div>
                <p className="font-medium text-[var(--blocked)]">Standing Locked</p>
                <p className="text-sm text-[var(--text-secondary)]">
                  This standing is marked as &quot;Final&quot; and cannot be modified. Final standings are locked to preserve tournament integrity.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tournament & Team Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Tournament & Team
              </CardTitle>
              <CardDescription>Select tournament and team for the standing entry</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="tournamentId">Tournament *</Label>
                <Select value={formData.tournamentId} onValueChange={v => setFormData(prev => ({ ...prev, tournamentId: v }))} disabled={isFinal}>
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
                <Label htmlFor="teamId">Team *</Label>
                <Select value={formData.teamId} onValueChange={v => setFormData(prev => ({ ...prev, teamId: v }))} disabled={isFinal || !formData.tournamentId}>
                  <SelectTrigger id="teamId">
                    <SelectValue placeholder={formData.tournamentId ? "Select team" : "Select tournament first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredTeams.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                {errors.teamId && <p className="text-sm text-[var(--blocked)] mt-1">{errors.teamId}</p>}
              </div>
            </CardContent>
          </Card>

          {/* Position */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[var(--warn)]" aria-hidden="true" />
                League Position
              </CardTitle>
              <CardDescription>Current position in the tournament table</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="position">Position *</Label>
                <Input
                  id="position"
                  name="position"
                  type="number"
                  min="1"
                  max="99"
                  value={formData.position}
                  onChange={handleChange}
                  placeholder="1"
                  disabled={isFinal}
                  className={cn("text-2xl text-center font-bold", errors.position && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.position}
                />
                {errors.position && <p className="text-sm text-[var(--blocked)] mt-1">{errors.position}</p>}
              </div>
            </CardContent>
          </Card>

          {/* Match Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Match Statistics
              </CardTitle>
              <CardDescription>Record match results for this team</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <Label htmlFor="played">Played *</Label>
                  <Input
                    id="played"
                    name="played"
                    type="number"
                    min="0"
                    value={formData.played}
                    onChange={handleChange}
                    placeholder="0"
                    disabled={isFinal}
                    className={cn("text-xl text-center font-bold", errors.played && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.played}
                  />
                  {errors.played && <p className="text-sm text-[var(--blocked)] mt-1">{errors.played}</p>}
                </div>
                <div>
                  <Label htmlFor="won">Won *</Label>
                  <Input
                    id="won"
                    name="won"
                    type="number"
                    min="0"
                    value={formData.won}
                    onChange={handleChange}
                    placeholder="0"
                    disabled={isFinal}
                    className="text-xl text-center font-bold text-[var(--ready)]"
                  />
                </div>
                <div>
                  <Label htmlFor="drawn">Drawn *</Label>
                  <Input
                    id="drawn"
                    name="drawn"
                    type="number"
                    min="0"
                    value={formData.drawn}
                    onChange={handleChange}
                    placeholder="0"
                    disabled={isFinal}
                    className="text-xl text-center font-bold text-[var(--accent)]"
                  />
                </div>
                <div>
                  <Label htmlFor="lost">Lost *</Label>
                  <Input
                    id="lost"
                    name="lost"
                    type="number"
                    min="0"
                    value={formData.lost}
                    onChange={handleChange}
                    placeholder="0"
                    disabled={isFinal}
                    className="text-xl text-center font-bold text-[var(--blocked)]"
                  />
                </div>
              </div>
              {errors.played && <p className="text-sm text-[var(--blocked)]">{errors.played}</p>}
            </CardContent>
          </Card>

          {/* Goals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Goals
              </CardTitle>
              <CardDescription>Goals scored and conceded (GD calculated automatically)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="gf">Goals For (GF) *</Label>
                  <Input
                    id="gf"
                    name="gf"
                    type="number"
                    min="0"
                    value={formData.gf}
                    onChange={handleChange}
                    placeholder="0"
                    disabled={isFinal}
                    className="text-xl text-center font-bold"
                  />
                  {errors.gf && <p className="text-sm text-[var(--blocked)] mt-1">{errors.gf}</p>}
                </div>
                <div>
                  <Label htmlFor="ga">Goals Against (GA) *</Label>
                  <Input
                    id="ga"
                    name="ga"
                    type="number"
                    min="0"
                    value={formData.ga}
                    onChange={handleChange}
                    placeholder="0"
                    disabled={isFinal}
                    className="text-xl text-center font-bold"
                  />
                  {errors.ga && <p className="text-sm text-[var(--blocked)] mt-1">{errors.ga}</p>}
                </div>
                <div>
                  <Label htmlFor="gd">Goal Difference (GD) *</Label>
                  <Input
                    id="gd"
                    name="gd"
                    type="number"
                    value={formData.gd}
                    readOnly
                    className={cn("text-xl text-center font-bold", formData.gd > 0 ? "text-[var(--ready)]" : formData.gd < 0 ? "text-[var(--blocked)]" : "text-[var(--text-primary)]")}
                  />
                  <p className="text-xs text-[var(--text-muted)] mt-1">Auto-calculated: GF - GA</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Points */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Points
              </CardTitle>
              <CardDescription>Total points (calculated: Win = 3, Draw = 1, Loss = 0)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="points">Total Points *</Label>
                  <Input
                    id="points"
                    name="points"
                    type="number"
                    min="0"
                    value={formData.points}
                    readOnly
                    className="text-2xl text-center font-bold text-[var(--text-primary)]"
                  />
                  <p className="text-xs text-[var(--text-muted)] mt-1">Auto-calculated: W×3 + D×1</p>
                </div>
                <div>
                  <Label>Points Breakdown</Label>
                  <div className="flex items-center justify-center gap-4 text-sm text-[var(--text-secondary)]">
                    <span>{formData.won}W × 3 = {formData.won * 3} pts</span>
                    <span>{formData.drawn}D × 1 = {formData.drawn} pts</span>
                    <span>{formData.lost}L × 0 = 0 pts</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status & Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[var(--warn)]" aria-hidden="true" />
                Status & Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="status">Standing Status *</Label>
                <Select value={formData.status} onValueChange={v => setFormData(prev => ({ ...prev, status: v }))} disabled={isFinal}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {standingStatusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Tiebreaker notes, form guide, injuries, etc."
                  rows={3}
                  disabled={isFinal}
                />
              </div>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card className="border-[var(--border)]/50">
            <CardHeader>
              <CardTitle className="text-sm">Record Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3 text-sm text-[var(--text-secondary)]">
              <div>
                <p className="text-[var(--text-muted)]">Created</p>
                <p>{mockStanding.createdAt.toLocaleDateString()} at {mockStanding.createdAt.toLocaleTimeString()}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Last Updated</p>
                <p>{mockStanding.updatedAt.toLocaleDateString()} at {mockStanding.updatedAt.toLocaleTimeString()}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Published</p>
                <p>{mockStanding.publishedAt ? mockStanding.publishedAt.toLocaleDateString() + " at " + mockStanding.publishedAt.toLocaleTimeString() : "Not published"}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Preview & Actions */}
        <div className="space-y-6">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!isFinal && (
                <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                  <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </Button>
              )}
              <Button type="button" variant="outline" asChild className="w-full">
                <Link href="/dashboard/standings">
                  <X className="w-4 h-4 mr-2" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
              {!isFinal && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full" disabled={isDeleting}>
                      <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                      {isDeleting ? "Deleting..." : "Delete Standing"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete standing</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this standing record? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
                        {isDeleting ? "Deleting..." : "Delete"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Standing Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="font-heading text-xl font-bold text-[var(--text-primary)]">{teamName || "Team Name"}</p>
                <p className="text-[var(--text-muted)]">{tournamentName || "Select tournament"}</p>
                <StatusChip variant={formData.status === "final" ? "ready" : formData.status === "published" ? "ready" : "waiting"} size="sm" className="mx-auto mt-2">
                  {standingStatusOptions.find(s => s.value === formData.status)?.label}
                </StatusChip>
              </div>

              <div className="pt-4 border-t border-[var(--border)] space-y-3">
                <div className="flex items-center justify-center gap-8 text-center">
                  <div>
                    <p className="text-xs text-[var(--text-muted)] uppercase tracking-wide">Pos</p>
                    <p className="font-heading text-3xl font-bold text-[var(--ready)]">#{formData.position}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--text-muted)] uppercase tracking-wide">Pts</p>
                    <p className="font-heading text-3xl font-bold text-[var(--text-primary)]">{formData.points}</p>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2 text-center text-sm">
                  <div className="p-2 bg-[var(--bgsunk)] rounded-lg">
                    <p className="text-[var(--text-muted)] text-xs">P</p>
                    <p className="font-medium">{formData.played}</p>
                  </div>
                  <div className="p-2 bg-[var(--ready-10)] rounded-lg">
                    <p className="text-[var(--text-muted)] text-xs">W</p>
                    <p className="font-medium text-[var(--ready)]">{formData.won}</p>
                  </div>
                  <div className="p-2 bg-[var(--accent-10)] rounded-lg">
                    <p className="text-[var(--text-muted)] text-xs">D</p>
                    <p className="font-medium text-[var(--accent)]">{formData.drawn}</p>
                  </div>
                  <div className="p-2 bg-[var(--blocked-10)] rounded-lg">
                    <p className="text-[var(--text-muted)] text-xs">L</p>
                    <p className="font-medium text-[var(--blocked)]">{formData.lost}</p>
                  </div>
                  <div className="p-2 bg-[var(--bgsunk)] rounded-lg">
                    <p className="text-[var(--text-muted)] text-xs">GF</p>
                    <p className="font-medium">{formData.gf}</p>
                  </div>
                  <div className="p-2 bg-[var(--bgsunk)] rounded-lg">
                    <p className="text-[var(--text-muted)] text-xs">GA</p>
                    <p className="font-medium">{formData.ga}</p>
                  </div>
                  <div className={cn("p-2 rounded-lg font-medium", formData.gd > 0 ? "bg-[var(--ready-10)] text-[var(--ready)]" : formData.gd < 0 ? "bg-[var(--blocked-10)] text-[var(--blocked)]" : "bg-[var(--bgsunk)] text-[var(--text-primary)]")}>
                    <p className="text-[var(--text-muted)] text-xs">GD</p>
                    <p>{formData.gd > 0 ? "+" : ""}{formData.gd}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
            <CardContent className="pt-6">
              <AlertTriangle className="w-5 h-5 text-[var(--warn)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm text-center text-[var(--text-secondary)]">
                Draft standings are only visible to organizers. Published standings appear on public tournament pages. Final standings are locked and cannot be modified.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}