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
  Users,
  Trophy,
  Shield,
  Mail,
  Phone,
  MapPin,
  AlertTriangle,
  Eye,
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

const teamStatusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "pending", label: "Pending Approval" },
  { value: "suspended", label: "Suspended" },
  { value: "disqualified", label: "Disqualified" },
]

const sportOptions = [
  { value: "football", label: "Football" },
  { value: "basketball", label: "Basketball" },
  { value: "cricket", label: "Cricket" },
  { value: "volleyball", label: "Volleyball" },
  { value: "badminton", label: "Badminton" },
  { value: "tennis", label: "Tennis" },
  { value: "table_tennis", label: "Table Tennis" },
  { value: "kabaddi", label: "Kabaddi" },
  { value: "hockey", label: "Hockey" },
  { value: "other", label: "Other" },
]

// Mock tournaments
const mockTournaments = [
  { id: "1", name: "Inter-College Football Championship 2025" },
  { id: "2", name: "Basketball League 2025" },
  { id: "3", name: "Cricket Premier Cup" },
]

// Mock team data for editing
const mockTeam = {
  id: "1",
  name: "Riverside FC",
  shortName: "RFC",
  tournamentId: "1",
  sport: "football",
  status: "active",
  captainName: "John Smith",
  captainEmail: "john@riversidefc.com",
  captainPhone: "+1 (555) 123-4567",
  coachName: "Mike Johnson",
  coachEmail: "mike@riversidefc.com",
  coachPhone: "+1 (555) 987-6543",
  homeVenue: "Riverside Sports Complex, Field 1",
  description: "Founded in 2010, Riverside FC has won 3 inter-college championships. Known for their attacking playstyle and strong youth academy.",
  logoUrl: "https://example.com/riverside-fc-logo.png",
  maxPlayers: 25,
  minPlayers: 11,
  isPublic: true,
  requiresApproval: true,
  createdAt: "2025-06-15T10:00:00Z",
  updatedAt: "2025-07-20T14:30:00Z",
  playerCount: 18,
  matchCount: 12,
  winCount: 8,
  lossCount: 2,
  drawCount: 2,
}

export default function EditTeamPage() {
  const router = useRouter()
  const params = useParams()
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const [formData, setFormData] = React.useState({
    name: mockTeam.name,
    shortName: mockTeam.shortName,
    tournamentId: mockTeam.tournamentId,
    sport: mockTeam.sport,
    status: mockTeam.status,
    captainName: mockTeam.captainName,
    captainEmail: mockTeam.captainEmail,
    captainPhone: mockTeam.captainPhone,
    coachName: mockTeam.coachName,
    coachEmail: mockTeam.coachEmail,
    coachPhone: mockTeam.coachPhone,
    homeVenue: mockTeam.homeVenue,
    description: mockTeam.description,
    logoUrl: mockTeam.logoUrl,
    maxPlayers: mockTeam.maxPlayers,
    minPlayers: mockTeam.minPlayers,
    isPublic: mockTeam.isPublic,
    requiresApproval: mockTeam.requiresApproval,
  })

  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = "Team name is required"
    if (!formData.shortName.trim()) newErrors.shortName = "Short name is required"
    if (!formData.tournamentId) newErrors.tournamentId = "Tournament is required"
    if (!formData.captainName.trim()) newErrors.captainName = "Captain name is required"
    if (!formData.captainEmail.trim()) newErrors.captainEmail = "Captain email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.captainEmail)) newErrors.captainEmail = "Invalid email format"
    if (formData.captainPhone && !/^[\d\s\-+()]{10,}$/.test(formData.captainPhone)) newErrors.captainPhone = "Invalid phone number"
    if (formData.coachEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.coachEmail)) newErrors.coachEmail = "Invalid email format"
    if (formData.coachPhone && !/^[\d\s\-+()]{10,}$/.test(formData.coachPhone)) newErrors.coachPhone = "Invalid phone number"
    if (formData.minPlayers > formData.maxPlayers) newErrors.minPlayers = "Min players cannot exceed max players"
    if (!formData.homeVenue.trim()) newErrors.homeVenue = "Home venue is required"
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
      toast({ title: "Team updated", description: `${formData.name} has been updated successfully.` })
      router.push("/dashboard/teams")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to update team. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast({ title: "Team deleted", description: "The team has been permanently removed." })
      router.push("/dashboard/teams")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to delete team. Please try again.", variant: "destructive" })
    } finally {
      setIsDeleting(false)
    }
  }

  const tournamentName = mockTournaments.find(t => t.id === formData.tournamentId)?.name

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Edit Team"
        description={`Editing ${formData.name}`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/dashboard/teams/${params.id}`} title="View team">
                <Eye className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/teams">
                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                Back to Teams
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Basic Information
              </CardTitle>
              <CardDescription>Team identity and tournament assignment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="name">Team Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Riverside FC"
                    className={cn(errors.name && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && <p className="text-sm text-[var(--blocked)] mt-1">{errors.name}</p>}
                </div>
                <div>
                  <Label htmlFor="shortName">Short Name / Abbreviation *</Label>
                  <Input
                    id="shortName"
                    name="shortName"
                    value={formData.shortName}
                    onChange={handleChange}
                    placeholder="e.g., RFC"
                    maxLength={5}
                    className={cn(errors.shortName && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.shortName}
                  />
                  {errors.shortName && <p className="text-sm text-[var(--blocked)] mt-1">{errors.shortName}</p>}
                </div>
              </div>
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
                  <Label htmlFor="sport">Sport *</Label>
                  <Select value={formData.sport} onValueChange={v => setFormData(prev => ({ ...prev, sport: v }))}>
                    <SelectTrigger id="sport">
                      <SelectValue placeholder="Select sport" />
                    </SelectTrigger>
                    <SelectContent>
                      {sportOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="status">Status *</Label>
                  <Select value={formData.status} onValueChange={v => setFormData(prev => ({ ...prev, status: v }))}>
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamStatusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="logoUrl">Logo URL</Label>
                <Input
                  id="logoUrl"
                  name="logoUrl"
                  value={formData.logoUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                />
                <p className="text-sm text-[var(--text-muted)] mt-1">URL to team logo/image (optional)</p>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Team history, achievements, motto, etc."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Captain Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Captain Information
              </CardTitle>
              <CardDescription>Primary contact for the team</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="captainName">Captain Name *</Label>
                <Input
                  id="captainName"
                  name="captainName"
                  value={formData.captainName}
                  onChange={handleChange}
                  placeholder="Captain full name"
                  className={cn(errors.captainName && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.captainName}
                />
                {errors.captainName && <p className="text-sm text-[var(--blocked)] mt-1">{errors.captainName}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="captainEmail">Captain Email *</Label>
                  <Input
                    id="captainEmail"
                    name="captainEmail"
                    type="email"
                    value={formData.captainEmail}
                    onChange={handleChange}
                    placeholder="captain@team.com"
                    className={cn(errors.captainEmail && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.captainEmail}
                  />
                  {errors.captainEmail && <p className="text-sm text-[var(--blocked)] mt-1">{errors.captainEmail}</p>}
                </div>
                <div>
                  <Label htmlFor="captainPhone">Captain Phone</Label>
                  <Input
                    id="captainPhone"
                    name="captainPhone"
                    value={formData.captainPhone}
                    onChange={handleChange}
                    placeholder="+1 (555) 123-4567"
                    className={cn(errors.captainPhone && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.captainPhone}
                  />
                  {errors.captainPhone && <p className="text-sm text-[var(--blocked)] mt-1">{errors.captainPhone}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Coach Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Coach Information (Optional)
              </CardTitle>
              <CardDescription>Team coach/manager details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="coachName">Coach Name</Label>
                <Input
                  id="coachName"
                  name="coachName"
                  value={formData.coachName}
                  onChange={handleChange}
                  placeholder="Coach full name"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="coachEmail">Coach Email</Label>
                  <Input
                    id="coachEmail"
                    name="coachEmail"
                    type="email"
                    value={formData.coachEmail}
                    onChange={handleChange}
                    placeholder="coach@team.com"
                    className={cn(errors.coachEmail && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.coachEmail}
                  />
                  {errors.coachEmail && <p className="text-sm text-[var(--blocked)] mt-1">{errors.coachEmail}</p>}
                </div>
                <div>
                  <Label htmlFor="coachPhone">Coach Phone</Label>
                  <Input
                    id="coachPhone"
                    name="coachPhone"
                    value={formData.coachPhone}
                    onChange={handleChange}
                    placeholder="+1 (555) 123-4567"
                    className={cn(errors.coachPhone && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.coachPhone}
                  />
                  {errors.coachPhone && <p className="text-sm text-[var(--blocked)] mt-1">{errors.coachPhone}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Squad & Venue */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Squad & Venue
              </CardTitle>
              <CardDescription>Player limits and home ground</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="minPlayers">Minimum Players *</Label>
                  <Input
                    id="minPlayers"
                    name="minPlayers"
                    type="number"
                    min="1"
                    value={formData.minPlayers}
                    onChange={handleChange}
                    className={cn(errors.minPlayers && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.minPlayers}
                  />
                  {errors.minPlayers && <p className="text-sm text-[var(--blocked)] mt-1">{errors.minPlayers}</p>}
                </div>
                <div>
                  <Label htmlFor="maxPlayers">Maximum Players *</Label>
                  <Input
                    id="maxPlayers"
                    name="maxPlayers"
                    type="number"
                    min="1"
                    value={formData.maxPlayers}
                    onChange={handleChange}
                    className={cn(errors.maxPlayers && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.maxPlayers}
                  />
                  {errors.maxPlayers && <p className="text-sm text-[var(--blocked)] mt-1">{errors.maxPlayers}</p>}
                </div>
              </div>
              <div>
                <Label htmlFor="homeVenue">Home Venue *</Label>
                <Input
                  id="homeVenue"
                  name="homeVenue"
                  value={formData.homeVenue}
                  onChange={handleChange}
                  placeholder="e.g., Riverside Sports Complex, Field 1"
                  className={cn(errors.homeVenue && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.homeVenue}
                />
                {errors.homeVenue && <p className="text-sm text-[var(--blocked)] mt-1">{errors.homeVenue}</p>}
              </div>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Settings
              </CardTitle>
              <CardDescription>Team visibility and registration options</CardDescription>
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
                  Make team publicly visible
                </Label>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="requiresApproval"
                  name="requiresApproval"
                  checked={formData.requiresApproval}
                  onChange={e => setFormData(prev => ({ ...prev, requiresApproval: e.target.checked }))}
                />
                <Label htmlFor="requiresApproval" className="cursor-pointer">
                  Require admin approval for player registrations
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card className="bg-[var(--bgsunk)]/50">
            <CardHeader>
              <CardTitle>Team Statistics</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              <div>
                <p className="text-[var(--text-muted)]">Players</p>
                <p className="font-mono text-[var(--text-primary)]">{mockTeam.playerCount} / {formData.maxPlayers}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Matches Played</p>
                <p className="font-mono text-[var(--text-primary)]">{mockTeam.matchCount}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Wins</p>
                <p className="font-mono text-[var(--ready)]">{mockTeam.winCount}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Losses</p>
                <p className="font-mono text-[var(--blocked)]">{mockTeam.lossCount}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="text-[var(--text-muted)]">Draws</p>
                <p className="font-mono text-[var(--info)]">{mockTeam.drawCount}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="text-[var(--text-muted)]">Created</p>
                <p className="font-mono text-[var(--text-primary)]">{new Date(mockTeam.createdAt).toLocaleString()}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="text-[var(--text-muted)]">Last Updated</p>
                <p className="font-mono text-[var(--text-primary)]">{new Date(mockTeam.updatedAt).toLocaleString()}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="text-[var(--text-muted)]">Team ID</p>
                <p className="font-mono text-[var(--text-primary)]">{mockTeam.id}</p>
              </div>
              <div className="lg:col-span-2">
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
                <Link href="/dashboard/teams">
                  <X className="w-4 h-4 mr-2" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full" disabled={isDeleting}>
                    <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                    {isDeleting ? "Deleting..." : "Delete Team"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete team</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this team? This action cannot be undone. All team data, players, matches, and statistics will be permanently removed.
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
              <CardTitle>Team Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {formData.logoUrl && (
                <div className="text-center">
                  <img
                    src={formData.logoUrl}
                    alt={`${formData.name} logo`}
                    className="w-24 h-24 mx-auto rounded-full object-cover border border-[var(--border)] mb-4"
                  />
                </div>
              )}
              <div className="text-center">
                <p className="font-heading text-xl font-bold text-[var(--text-primary)]">{formData.name || "Team Name"}</p>
                <p className="text-[var(--text-muted)] uppercase tracking-wide text-sm">{formData.shortName || "ABBR"}</p>
                <StatusChip variant={formData.status === "active" ? "ready" : formData.status === "pending" ? "waiting" : formData.status === "suspended" || formData.status === "disqualified" ? "blocked" : "info"} size="sm" className="mx-auto mt-2">
                  {teamStatusOptions.find(s => s.value === formData.status)?.label}
                </StatusChip>
              </div>
              <div className="pt-4 border-t border-[var(--border)] space-y-2 text-sm text-[var(--text-muted)]">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  <span>{sportOptions.find(s => s.value === formData.sport)?.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>{formData.minPlayers} - {formData.maxPlayers} players</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>{formData.homeVenue || "Home venue"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" aria-hidden="true" />
                  <span>Captain: {formData.captainName || "Not set"}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
            <CardContent className="pt-6">
              <AlertTriangle className="w-5 h-5 text-[var(--warn)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm text-center text-[var(--text-secondary)]">
                Team name and abbreviation must be unique within the tournament. Captain email will be used for all official communications.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}