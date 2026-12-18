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
  UserPlus,
  Mail,
  Phone,
  Calendar,
  AlertTriangle,
  Shield,
  Eye,
  Trophy,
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

const registrationStatusOptions = [
  { value: "pending", label: "Pending Review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "waitlisted", label: "Waitlisted" },
  { value: "cancelled", label: "Cancelled" },
]

const registrationTypeOptions = [
  { value: "player", label: "Player Registration" },
  { value: "team", label: "Team Registration" },
  { value: "official", label: "Official/Referee" },
  { value: "volunteer", label: "Volunteer" },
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
]

// Mock registration data for editing
const mockRegistration = {
  id: "1",
  tournamentId: "1",
  type: "player",
  status: "pending",
  teamId: "1",
  playerId: "1",
  fullName: "Alex Johnson",
  email: "alex@email.com",
  phone: "+1 (555) 123-4567",
  dateOfBirth: "2000-05-15",
  gender: "male",
  emergencyContact: "Sarah Johnson",
  emergencyPhone: "+1 (555) 987-6543",
  medicalInfo: "No known allergies. Previous ankle sprain (2023) - fully recovered.",
  experience: "intermediate",
  preferredPosition: "Midfielder",
  jerseySize: "M",
  notes: "Prefers morning training sessions.",
  requiresApproval: true,
  paymentStatus: "pending",
  paymentAmount: 50.00,
  createdAt: "2025-07-01T10:00:00Z",
  updatedAt: "2025-07-15T14:30:00Z",
  reviewedAt: null,
  reviewedBy: null,
}

export default function EditRegistrationPage() {
  const router = useRouter()
  const params = useParams()
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const [formData, setFormData] = React.useState({
    tournamentId: mockRegistration.tournamentId,
    type: mockRegistration.type,
    status: mockRegistration.status,
    teamId: mockRegistration.teamId,
    playerId: mockRegistration.playerId,
    fullName: mockRegistration.fullName,
    email: mockRegistration.email,
    phone: mockRegistration.phone,
    dateOfBirth: mockRegistration.dateOfBirth,
    gender: mockRegistration.gender,
    emergencyContact: mockRegistration.emergencyContact,
    emergencyPhone: mockRegistration.emergencyPhone,
    medicalInfo: mockRegistration.medicalInfo,
    experience: mockRegistration.experience,
    preferredPosition: mockRegistration.preferredPosition,
    jerseySize: mockRegistration.jerseySize,
    notes: mockRegistration.notes,
    requiresApproval: mockRegistration.requiresApproval,
    paymentStatus: mockRegistration.paymentStatus,
    paymentAmount: mockRegistration.paymentAmount,
  })

  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [filteredTeams, setFilteredTeams] = React.useState(mockTeams.filter(t => t.tournamentId === mockRegistration.tournamentId))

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

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.tournamentId) newErrors.tournamentId = "Tournament is required"
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required"
    if (!formData.email.trim()) newErrors.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Invalid email format"
    if (formData.phone && !/^[\d\s\-+()]{10,}$/.test(formData.phone)) newErrors.phone = "Invalid phone number"
    if (formData.emergencyPhone && !/^[\d\s\-+()]{10,}$/.test(formData.emergencyPhone)) newErrors.emergencyPhone = "Invalid phone number"
    if (formData.type === "player" && !formData.dateOfBirth) newErrors.dateOfBirth = "Date of birth is required for players"
    if ((formData.type === "player" || formData.type === "team") && !formData.teamId) newErrors.teamId = "Team is required"
    if (!formData.jerseySize.trim()) newErrors.jerseySize = "Jersey size is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === "number") {
      setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }))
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
      toast({ title: "Registration updated", description: `${formData.fullName}'s registration has been updated.` })
      router.push("/dashboard/registrations")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to update registration. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast({ title: "Registration deleted", description: "The registration has been permanently removed." })
      router.push("/dashboard/registrations")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to delete registration. Please try again.", variant: "destructive" })
    } finally {
      setIsDeleting(false)
    }
  }

  const tournamentName = mockTournaments.find(t => t.id === formData.tournamentId)?.name
  const teamName = mockTeams.find(t => t.id === formData.teamId)?.name

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Edit Registration"
        description={`Editing ${formData.fullName}'s registration`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/dashboard/registrations/${params.id}`} title="View registration">
                <Eye className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/registrations">
                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                Back to Registrations
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tournament & Type */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Tournament & Registration Type
              </CardTitle>
              <CardDescription>Select tournament and type of registration</CardDescription>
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
                  <Label htmlFor="type">Registration Type *</Label>
                  <Select value={formData.type} onValueChange={v => setFormData(prev => ({ ...prev, type: v }))}>
                    <SelectTrigger id="type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {registrationTypeOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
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
                      {registrationStatusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Team Selection */}
          {(formData.type === "player" || formData.type === "team") && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Team Assignment
                </CardTitle>
                <CardDescription>{formData.type === "team" ? "Register a team" : "Assign player to a team"}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="teamId">Team *</Label>
                  <Select value={formData.teamId} onValueChange={v => setFormData(prev => ({ ...prev, teamId: v }))}>
                    <SelectTrigger id="teamId" disabled={!formData.tournamentId}>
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
          )}

          {/* Participant Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Participant Details
              </CardTitle>
              <CardDescription>Personal information for the registrant</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Full legal name"
                  className={cn(errors.fullName && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.fullName}
                />
                {errors.fullName && <p className="text-sm text-[var(--blocked)] mt-1">{errors.fullName}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="email@example.com"
                    className={cn(errors.email && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && <p className="text-sm text-[var(--blocked)] mt-1">{errors.email}</p>}
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 123-4567"
                    className={cn(errors.phone && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.phone}
                  />
                  {errors.phone && <p className="text-sm text-[var(--blocked)] mt-1">{errors.phone}</p>}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="dateOfBirth">Date of Birth {formData.type === "player" && <span className="text-[var(--blocked)]">*</span>}</Label>
                  <Input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className={cn(errors.dateOfBirth && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.dateOfBirth}
                    max={new Date().toISOString().split("T")[0]}
                  />
                  {errors.dateOfBirth && <p className="text-sm text-[var(--blocked)] mt-1">{errors.dateOfBirth}</p>}
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={formData.gender} onValueChange={v => setFormData(prev => ({ ...prev, gender: v }))}>
                    <SelectTrigger id="gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer_not">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="jerseySize">Jersey Size *</Label>
                  <Select value={formData.jerseySize} onValueChange={v => setFormData(prev => ({ ...prev, jerseySize: v }))}>
                    <SelectTrigger id="jerseySize">
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="XS">XS</SelectItem>
                      <SelectItem value="S">S</SelectItem>
                      <SelectItem value="M">M</SelectItem>
                      <SelectItem value="L">L</SelectItem>
                      <SelectItem value="XL">XL</SelectItem>
                      <SelectItem value="XXL">XXL</SelectItem>
                    </SelectContent>
                    </Select>
                  {errors.jerseySize && <p className="text-sm text-[var(--blocked)] mt-1">{errors.jerseySize}</p>}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="emergencyContact">Emergency Contact Name</Label>
                  <Input
                    id="emergencyContact"
                    name="emergencyContact"
                    value={formData.emergencyContact}
                    onChange={handleChange}
                    placeholder="Emergency contact full name"
                  />
                </div>
                <div>
                  <Label htmlFor="emergencyPhone">Emergency Contact Phone</Label>
                  <Input
                    id="emergencyPhone"
                    name="emergencyPhone"
                    value={formData.emergencyPhone}
                    onChange={handleChange}
                    placeholder="+1 (555) 123-4567"
                    className={cn(errors.emergencyPhone && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.emergencyPhone}
                  />
                  {errors.emergencyPhone && <p className="text-sm text-[var(--blocked)] mt-1">{errors.emergencyPhone}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Player-specific fields */}
          {formData.type === "player" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Player Details
                </CardTitle>
                <CardDescription>Sport-specific information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="preferredPosition">Preferred Position</Label>
                    <Input
                      id="preferredPosition"
                      name="preferredPosition"
                      value={formData.preferredPosition}
                      onChange={handleChange}
                      placeholder="e.g., Striker, Goalkeeper, Midfielder"
                    />
                  </div>
                  <div>
                    <Label htmlFor="experience">Experience Level</Label>
                    <Select value={formData.experience} onValueChange={v => setFormData(prev => ({ ...prev, experience: v }))}>
                      <SelectTrigger id="experience">
                        <SelectValue placeholder="Select experience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                        <SelectItem value="professional">Professional</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="medicalInfo">Medical Information</Label>
                  <Textarea
                    id="medicalInfo"
                    name="medicalInfo"
                    value={formData.medicalInfo}
                    onChange={handleChange}
                    placeholder="Allergies, conditions, medications, etc. (confidential)"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment & Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Payment & Settings
              </CardTitle>
              <CardDescription>Registration fees and approval requirements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="paymentStatus">Payment Status</Label>
                  <Select value={formData.paymentStatus} onValueChange={v => setFormData(prev => ({ ...prev, paymentStatus: v }))}>
                    <SelectTrigger id="paymentStatus">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="partial">Partial</SelectItem>
                      <SelectItem value="waived">Waived</SelectItem>
                      <SelectItem value="refunded">Refunded</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="paymentAmount">Registration Fee</Label>
                  <Input
                    id="paymentAmount"
                    name="paymentAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.paymentAmount}
                    onChange={handleChange}
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="requiresApproval"
                  name="requiresApproval"
                  checked={formData.requiresApproval}
                  onChange={e => setFormData(prev => ({ ...prev, requiresApproval: e.target.checked }))}
                />
                <Label htmlFor="requiresApproval" className="cursor-pointer">
                  Require admin approval before confirmation
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Additional Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Special requests, accommodations, or any other information"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card className="bg-[var(--bgsunk)]/50">
            <CardHeader>
              <CardTitle>Registration Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              <div>
                <p className="text-[var(--text-muted)]">Created</p>
                <p className="font-mono text-[var(--text-primary)]">{new Date(mockRegistration.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Last Updated</p>
                <p className="font-mono text-[var(--text-primary)]">{new Date(mockRegistration.updatedAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Registration ID</p>
                <p className="font-mono text-[var(--text-primary)]">{mockRegistration.id}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Tournament</p>
                <p className="text-[var(--text-primary)]">{tournamentName}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="text-[var(--text-muted)]">Reviewed At</p>
                <p className="font-mono text-[var(--text-primary)]">{mockRegistration.reviewedAt ? new Date(mockRegistration.reviewedAt).toLocaleString() : "Not reviewed"}</p>
              </div>
              <div className="lg:col-span-2">
                <p className="text-[var(--text-muted)]">Reviewed By</p>
                <p className="font-mono text-[var(--text-primary)]">{mockRegistration.reviewedBy || "N/A"}</p>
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
                <Link href="/dashboard/registrations">
                  <X className="w-4 h-4 mr-2" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full" disabled={isDeleting}>
                    <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                    {isDeleting ? "Deleting..." : "Delete Registration"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete registration</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this registration? This action cannot be undone. All registration data will be permanently removed.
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
              <CardTitle>Registration Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-center">
                <p className="font-heading text-xl font-bold text-[var(--text-primary)]">{formData.fullName || "Participant Name"}</p>
                <p className="text-[var(--text-muted)] capitalize">{formData.type} Registration</p>
                <StatusChip variant={formData.status === "approved" ? "ready" : formData.status === "pending" || formData.status === "waitlisted" ? "waiting" : formData.status === "rejected" || formData.status === "cancelled" ? "blocked" : "info"} size="sm" className="mx-auto mt-2">
                  {registrationStatusOptions.find(s => s.value === formData.status)?.label}
                </StatusChip>
              </div>
              <div className="pt-4 border-t border-[var(--border)] space-y-2 text-sm text-[var(--text-muted)]">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  <span>{mockTournaments.find(t => t.id === formData.tournamentId)?.name || "Select tournament"}</span>
                </div>
                {(formData.type === "player" || formData.type === "team") && (
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4" aria-hidden="true" />
                    <span>{teamName || "Select team"}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>{formData.email || "Email"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>{formData.phone || "Phone"}</span>
                </div>
                {formData.type === "player" && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>{formData.dateOfBirth ? new Date(formData.dateOfBirth).toLocaleDateString() : "Date of birth"}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <StatusChip variant={formData.paymentStatus === "paid" ? "ready" : formData.paymentStatus === "pending" ? "waiting" : "info"} size="sm">
                    {formData.paymentStatus.charAt(0).toUpperCase() + formData.paymentStatus.slice(1)} - ${formData.paymentAmount.toFixed(2)}
                  </StatusChip>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
            <CardContent className="pt-6">
              <AlertTriangle className="w-5 h-5 text-[var(--warn)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm text-center text-[var(--text-secondary)]">
                Changing registration status to &quot;Approved&quot; will confirm the participant&apos;s spot. Rejected registrations cannot be restored - use &quot;Waitlisted&quot; instead if unsure.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}