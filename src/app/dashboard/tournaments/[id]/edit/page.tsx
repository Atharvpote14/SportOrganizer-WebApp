"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  X,
  Calendar,
  MapPin,
  Users,
  Trophy,
  DollarSign,
  Hash,
  AlertTriangle,
  Trash2,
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
import { cn } from "@/lib/utils"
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

const sportOptions = [
  { value: "football", label: "Football" },
  { value: "basketball", label: "Basketball" },
  { value: "cricket", label: "Cricket" },
  { value: "volleyball", label: "Volleyball" },
  { value: "tennis", label: "Tennis" },
  { value: "badminton", label: "Badminton" },
  { value: "table_tennis", label: "Table Tennis" },
  { value: "swimming", label: "Swimming" },
  { value: "athletics", label: "Athletics" },
  { value: "other", label: "Other" },
]

const formatOptions = [
  { value: "knockout", label: "Knockout" },
  { value: "league", label: "League/Round Robin" },
  { value: "group_knockout", label: "Group Stage + Knockout" },
  { value: "swiss", label: "Swiss System" },
]

const statusOptions = [
  { value: "draft", label: "Draft" },
  { value: "registration_open", label: "Registration Open" },
  { value: "registration_closed", label: "Registration Closed" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
]

// Mock tournament data - replace with actual fetch
const mockTournament = {
  id: "1",
  name: "Inter-College Football Championship 2025",
  shortName: "ICFC 2025",
  sport: "football",
  format: "group_knockout",
  status: "registration_open",
  description: "Annual inter-college football championship featuring teams from across the region.",
  venue: "Main Sports Complex",
  address: "Sports Avenue, Sector 12",
  city: "Mumbai",
  state: "Maharashtra",
  country: "India",
  startDate: "2025-04-01",
  endDate: "2025-04-30",
  registrationStart: "2025-03-01T00:00",
  registrationEnd: "2025-03-20T23:59",
  maxTeams: 16,
  minPlayersPerTeam: 11,
  maxPlayersPerTeam: 22,
  entryFee: 5000,
  prizePool: 100000,
  rules: "Standard FIFA rules apply. Group stage followed by knockout. 90 minutes per match.",
  contactEmail: "football@tevra.com",
  contactPhone: "+91 9876543210",
  isPublic: true,
  allowWaitlist: true,
  requireApproval: true,
  createdAt: "2025-02-15T10:00:00",
  updatedAt: "2025-03-10T14:30:00",
  registrationsCount: 12,
  matchesCount: 0,
}

export default function EditTournamentPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [tournament, setTournament] = React.useState(mockTournament)

  const [formData, setFormData] = React.useState({
    name: tournament.name,
    shortName: tournament.shortName,
    sport: tournament.sport,
    format: tournament.format,
    status: tournament.status,
    description: tournament.description,
    venue: tournament.venue,
    address: tournament.address,
    city: tournament.city,
    state: tournament.state,
    country: tournament.country,
    startDate: tournament.startDate,
    endDate: tournament.endDate,
    registrationStart: tournament.registrationStart,
    registrationEnd: tournament.registrationEnd,
    maxTeams: tournament.maxTeams,
    minPlayersPerTeam: tournament.minPlayersPerTeam,
    maxPlayersPerTeam: tournament.maxPlayersPerTeam,
    entryFee: tournament.entryFee,
    prizePool: tournament.prizePool,
    rules: tournament.rules,
    contactEmail: tournament.contactEmail,
    contactPhone: tournament.contactPhone,
    isPublic: tournament.isPublic,
    allowWaitlist: tournament.allowWaitlist,
    requireApproval: tournament.requireApproval,
  })

  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = "Tournament name is required"
    if (!formData.shortName.trim()) newErrors.shortName = "Short name is required"
    if (!formData.venue.trim()) newErrors.venue = "Venue is required"
    if (!formData.startDate) newErrors.startDate = "Start date is required"
    if (!formData.endDate) newErrors.endDate = "End date is required"
    if (!formData.registrationStart) newErrors.registrationStart = "Registration start date is required"
    if (!formData.registrationEnd) newErrors.registrationEnd = "Registration end date is required"
    if (formData.maxTeams < 2) newErrors.maxTeams = "Minimum 2 teams required"
    if (formData.minPlayersPerTeam < 1) newErrors.minPlayersPerTeam = "Minimum 1 player per team required"
    if (formData.maxPlayersPerTeam < formData.minPlayersPerTeam) newErrors.maxPlayersPerTeam = "Must be greater than or equal to min players"
    if (new Date(formData.endDate) < new Date(formData.startDate)) newErrors.endDate = "End date must be after start date"
    if (new Date(formData.registrationEnd) < new Date(formData.registrationStart)) newErrors.registrationEnd = "Registration end must be after start"
    if (new Date(formData.registrationStart) > new Date(formData.startDate)) newErrors.registrationStart = "Registration must start before tournament starts"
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
      toast({ title: "Tournament updated", description: `${formData.name} has been updated successfully.` })
      router.push("/dashboard/tournaments")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to update tournament. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast({ title: "Tournament deleted", description: "The tournament has been permanently deleted." })
      router.push("/dashboard/tournaments")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to delete tournament. Please try again.", variant: "destructive" })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Edit Tournament"
        description="Modify tournament details and settings"
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/tournaments">
                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                Back to Tournaments
              </Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]">
                  <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Tournament</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete &quot;{tournament.name}&quot;? This action cannot be undone and will remove all associated registrations, matches, and standings.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-[var(--blocked)] hover:bg-[var(--blocked)]/90">
                    Delete Tournament
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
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
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Basic Information
              </CardTitle>
              <CardDescription>Core details about your tournament</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="name">Tournament Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Inter-College Football Championship 2025"
                    className={cn(errors.name && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "name-error" : undefined}
                  />
                  {errors.name && <p id="name-error" className="text-sm text-[var(--blocked)] mt-1">{errors.name}</p>}
                </div>
                <div>
                  <Label htmlFor="shortName">Short Name / Abbreviation *</Label>
                  <Input
                    id="shortName"
                    name="shortName"
                    value={formData.shortName}
                    onChange={handleChange}
                    placeholder="e.g., ICFC 2025"
                    maxLength={10}
                    className={cn(errors.shortName && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.shortName}
                    aria-describedby={errors.shortName ? "shortName-error" : undefined}
                  />
                  {errors.shortName && <p id="shortName-error" className="text-sm text-[var(--blocked)] mt-1">{errors.shortName}</p>}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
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
                  <Label htmlFor="format">Format *</Label>
                  <Select value={formData.format} onValueChange={v => setFormData(prev => ({ ...prev, format: v }))}>
                    <SelectTrigger id="format">
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      {formatOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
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
                      {statusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the tournament, format details, special rules, etc."
                  rows={4}
                />
              </div>
              <div>
                <Label htmlFor="rules">Rules & Regulations</Label>
                <Textarea
                  id="rules"
                  name="rules"
                  value={formData.rules}
                  onChange={handleChange}
                  placeholder="Enter tournament rules, match formats, scoring systems, etc."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Dates & Venue */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Dates & Venue
              </CardTitle>
              <CardDescription>Schedule and location details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="startDate">Tournament Start Date *</Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleChange}
                    className={cn(errors.startDate && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.startDate}
                  />
                  {errors.startDate && <p className="text-sm text-[var(--blocked)] mt-1">{errors.startDate}</p>}
                </div>
                <div>
                  <Label htmlFor="endDate">Tournament End Date *</Label>
                  <Input
                    id="endDate"
                    name="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={handleChange}
                    className={cn(errors.endDate && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.endDate}
                  />
                  {errors.endDate && <p className="text-sm text-[var(--blocked)] mt-1">{errors.endDate}</p>}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="registrationStart">Registration Opens *</Label>
                  <Input
                    id="registrationStart"
                    name="registrationStart"
                    type="datetime-local"
                    value={formData.registrationStart}
                    onChange={handleChange}
                    className={cn(errors.registrationStart && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.registrationStart}
                  />
                  {errors.registrationStart && <p className="text-sm text-[var(--blocked)] mt-1">{errors.registrationStart}</p>}
                </div>
                <div>
                  <Label htmlFor="registrationEnd">Registration Closes *</Label>
                  <Input
                    id="registrationEnd"
                    name="registrationEnd"
                    type="datetime-local"
                    value={formData.registrationEnd}
                    onChange={handleChange}
                    className={cn(errors.registrationEnd && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.registrationEnd}
                  />
                  {errors.registrationEnd && <p className="text-sm text-[var(--blocked)] mt-1">{errors.registrationEnd}</p>}
                </div>
              </div>
              <div>
                <Label htmlFor="venue">Venue Name *</Label>
                <Input
                  id="venue"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  placeholder="e.g., Main Sports Complex"
                  className={cn(errors.venue && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.venue}
                />
                {errors.venue && <p className="text-sm text-[var(--blocked)] mt-1">{errors.venue}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" name="address" value={formData.address} onChange={handleChange} placeholder="Street address" />
                </div>
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input id="city" name="city" value={formData.city} onChange={handleChange} placeholder="City" />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input id="state" name="state" value={formData.state} onChange={handleChange} placeholder="State" />
                </div>
              </div>
              <div>
                <Label htmlFor="country">Country</Label>
                <Input id="country" name="country" value={formData.country} onChange={handleChange} placeholder="Country" />
              </div>
            </CardContent>
          </Card>

          {/* Team & Player Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Team & Player Settings
              </CardTitle>
              <CardDescription>Configure team composition and limits</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="maxTeams">Maximum Teams *</Label>
                  <Input
                    id="maxTeams"
                    name="maxTeams"
                    type="number"
                    min="2"
                    max="128"
                    value={formData.maxTeams}
                    onChange={handleChange}
                    className={cn(errors.maxTeams && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.maxTeams}
                  />
                  {errors.maxTeams && <p className="text-sm text-[var(--blocked)] mt-1">{errors.maxTeams}</p>}
                </div>
                <div>
                  <Label htmlFor="minPlayersPerTeam">Min Players/Team *</Label>
                  <Input
                    id="minPlayersPerTeam"
                    name="minPlayersPerTeam"
                    type="number"
                    min="1"
                    max="50"
                    value={formData.minPlayersPerTeam}
                    onChange={handleChange}
                    className={cn(errors.minPlayersPerTeam && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.minPlayersPerTeam}
                  />
                  {errors.minPlayersPerTeam && <p className="text-sm text-[var(--blocked)] mt-1">{errors.minPlayersPerTeam}</p>}
                </div>
                <div>
                  <Label htmlFor="maxPlayersPerTeam">Max Players/Team *</Label>
                  <Input
                    id="maxPlayersPerTeam"
                    name="maxPlayersPerTeam"
                    type="number"
                    min="1"
                    max="50"
                    value={formData.maxPlayersPerTeam}
                    onChange={handleChange}
                    className={cn(errors.maxPlayersPerTeam && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.maxPlayersPerTeam}
                  />
                  {errors.maxPlayersPerTeam && <p className="text-sm text-[var(--blocked)] mt-1">{errors.maxPlayersPerTeam}</p>}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="allowWaitlist"
                  name="allowWaitlist"
                  checked={formData.allowWaitlist}
                  onChange={e => setFormData(prev => ({ ...prev, allowWaitlist: e.target.checked }))}
                />
                <Label htmlFor="allowWaitlist" className="cursor-pointer">
                  Allow waitlist when tournament is full
                </Label>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="requireApproval"
                  name="requireApproval"
                  checked={formData.requireApproval}
                  onChange={e => setFormData(prev => ({ ...prev, requireApproval: e.target.checked }))}
                />
                <Label htmlFor="requireApproval" className="cursor-pointer">
                  Require organizer approval for registrations
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Financial */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Financial Details
              </CardTitle>
              <CardDescription>Entry fees and prize distribution (optional)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="entryFee">Entry Fee per Team (₹)</Label>
                  <Input
                    id="entryFee"
                    name="entryFee"
                    type="number"
                    min="0"
                    value={formData.entryFee}
                    onChange={handleChange}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="prizePool">Total Prize Pool (₹)</Label>
                  <Input
                    id="prizePool"
                    name="prizePool"
                    type="number"
                    min="0"
                    value={formData.prizePool}
                    onChange={handleChange}
                    placeholder="0"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact & Visibility */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Hash className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Contact & Visibility
              </CardTitle>
              <CardDescription>Public listing and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    name="contactEmail"
                    type="email"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    placeholder="tournament@tevra.com"
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">Contact Phone</Label>
                  <Input
                    id="contactPhone"
                    name="contactPhone"
                    type="tel"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    placeholder="+91 XXXXXXXXXX"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="isPublic"
                  name="isPublic"
                  checked={formData.isPublic}
                  onChange={e => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
                />
                <Label htmlFor="isPublic" className="cursor-pointer">
                  Make tournament publicly visible
                </Label>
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
                <Link href="/dashboard/tournaments">
                  <X className="w-4 h-4 mr-2" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-[var(--text-muted)]">Current Status</p>
                <StatusChip
                  status={
                    formData.status === "draft" ? "waiting" :
                    formData.status === "registration_open" ? "ready" :
                    formData.status === "ongoing" ? "info" :
                    formData.status === "completed" ? "ready" : "blocked"
                  }
                  label={statusOptions.find(s => s.value === formData.status)?.label || formData.status}
                  size="lg"
                />
              </div>
              <div className="pt-4 border-t border-[var(--border)]">
                <p className="text-sm font-medium text-[var(--text-primary)]">{formData.name || "Tournament Name"}</p>
                <p className="text-sm text-[var(--text-muted)]">{formData.sport ? sportOptions.find(s => s.value === formData.sport)?.label : "Sport"}</p>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  {formData.startDate ? new Date(formData.startDate).toLocaleDateString() : "Start Date"} -{" "}
                  {formData.endDate ? new Date(formData.endDate).toLocaleDateString() : "End Date"}
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  {formData.venue || "Venue"}
                </p>
              </div>
              <div className="pt-4 border-t border-[var(--border)]">
                <p className="text-xs text-[var(--text-muted)]">Created: {new Date(tournament.createdAt).toLocaleDateString()}</p>
                <p className="text-xs text-[var(--text-muted)]">Updated: {new Date(tournament.updatedAt).toLocaleDateString()}</p>
                <p className="text-xs text-[var(--text-muted)]">Registrations: {tournament.registrationsCount}/{tournament.maxTeams}</p>
                <p className="text-xs text-[var(--text-muted)]">Matches: {tournament.matchesCount}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
            <CardContent className="pt-6">
              <AlertTriangle className="w-5 h-5 text-[var(--warn)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm text-center text-[var(--text-secondary)]">
                Changing tournament dates or format after registrations open may affect registered teams. Notify participants of any changes.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}