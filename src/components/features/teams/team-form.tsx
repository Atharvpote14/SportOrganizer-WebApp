"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Save, X, Users, Trophy, Shield, Trash2, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip } from "@/components/ui/status-chip"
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
import {
  TEAM_STATUS_OPTIONS,
  isStaffRole,
  teamStatusChip,
  type CaptainOption,
  type TeamFormInput,
  type TeamOption,
} from "@/lib/teams"
import { isValidImageUrl } from "@/lib/tournaments"
import { ActionLoader } from "@/components/ui/action-loader"
import { createTeam, deleteTeam, updateTeam } from "@/app/dashboard/teams/actions"

interface TeamFormProps {
  mode: "create" | "edit"
  teamId?: string
  role: string
  currentUser: { id: string; name: string; email: string }
  tournaments: TeamOption[]
  captains: CaptainOption[]
  initialData?: TeamFormInput
  extra?: {
    createdAt: string
    updatedAt: string
    memberCount: number
    matchesCount: number
  }
}

const emptyForm: TeamFormInput = {
  name: "",
  shortName: "",
  tournamentId: "",
  captainId: "",
  status: "pending",
  logoUrl: "",
  maxPlayers: 15,
}

export default function TeamForm({
  mode,
  teamId,
  role,
  currentUser,
  tournaments,
  captains,
  initialData,
  extra,
}: TeamFormProps) {
  const router = useRouter()
  const isEdit = mode === "edit"
  const isStaff = isStaffRole(role)
  const canDelete = isEdit && ["ADMIN", "SUPER_ADMIN"].includes(role)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [logoError, setLogoError] = React.useState(false)
  const [formData, setFormData] = React.useState<TeamFormInput>({
    ...emptyForm,
    captainId: currentUser.id,
    ...(initialData ?? {}),
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const selectedTournament = tournaments.find((t) => t.id === formData.tournamentId)
  const captainLabel =
    captains.find((c) => c.id === formData.captainId)?.name ?? currentUser.name
  const statusLabel =
    TEAM_STATUS_OPTIONS.find((s) => s.value === formData.status)?.label ?? formData.status
  const statusDb = {
    pending: "PENDING",
    approved: "APPROVED",
    active: "ACTIVE",
    waitlisted: "WAITLISTED",
    eliminated: "ELIMINATED",
    rejected: "REJECTED",
  }[formData.status] ?? "PENDING"
  const logoPreview = formData.logoUrl.trim()
  const showLogoPreview = Boolean(logoPreview) && isValidImageUrl(logoPreview) && !logoError

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = "Team name is required"
    if (formData.name.trim().length > 80) newErrors.name = "Team name must be 80 characters or less"
    if (!formData.tournamentId) newErrors.tournamentId = "Tournament is required"
    if (formData.shortName.trim().length > 12) {
      newErrors.shortName = "Short name must be 12 characters or less"
    }
    if (formData.logoUrl.trim() && !isValidImageUrl(formData.logoUrl)) {
      newErrors.logoUrl = "Enter a valid image URL starting with http:// or https://"
    }
    if (!Number.isFinite(formData.maxPlayers) || formData.maxPlayers < 1) {
      newErrors.maxPlayers = "Maximum players must be at least 1"
    } else if (formData.maxPlayers > 100) {
      newErrors.maxPlayers = "Maximum players cannot be more than 100"
    } else if (selectedTournament && formData.maxPlayers > selectedTournament.maxPlayersPerTeam) {
      newErrors.maxPlayers = `This tournament allows up to ${selectedTournament.maxPlayersPerTeam} players per team`
    }
    if (isStaff && !formData.captainId) newErrors.captainId = "Captain is required"
    if (isStaff && !formData.status) newErrors.status = "Status is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target
    if (type === "number") {
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) || 0 }))
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
    if (name === "logoUrl") setLogoError(false)
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const handleTournamentChange = (value: string) => {
    setFormData((prev) => {
      const next = { ...prev, tournamentId: value }
      if (!isEdit) {
        const tournament = tournaments.find((t) => t.id === value)
        if (tournament) next.maxPlayers = tournament.maxPlayersPerTeam
      }
      return next
    })
    if (errors.tournamentId) setErrors((prev) => ({ ...prev, tournamentId: "" }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const payload: TeamFormInput = {
        ...formData,
        name: formData.name.trim(),
        shortName: formData.shortName.trim(),
        logoUrl: formData.logoUrl.trim(),
        captainId: formData.captainId || currentUser.id,
      }

      const result =
        isEdit && teamId ? await updateTeam(teamId, payload) : await createTeam(payload)

      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }

      toast({
        title: isEdit ? "Team updated" : "Team created",
        description: `${payload.name} has been ${isEdit ? "updated" : "created"} successfully.`,
      })
      router.push(`/dashboard/teams/${result.id}`)
      router.refresh()
    } catch (err) {
      console.error("[teams] Save failed:", err)
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!teamId) return

    setIsDeleting(true)
    try {
      const result = await deleteTeam(teamId)
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Team deleted", description: "The team has been permanently deleted." })
      router.push("/dashboard/teams")
      router.refresh()
    } catch (err) {
      console.error("[teams] Delete failed:", err)
      toast({ title: "Error", description: "Could not delete the team. Please try again.", variant: "destructive" })
    } finally {
      setIsDeleting(false)
    }
  }

  const actionMessage = isDeleting
    ? "Deleting team..."
    : isEdit
      ? "Saving changes..."
      : "Creating team..."

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ActionLoader show={isSubmitting || isDeleting} message={actionMessage} />
      <PageHeader
        title={isEdit ? "Edit Team" : "Create Team"}
        description={isEdit ? `Editing ${formData.name || "team"}` : "Register a new team for a tournament"}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/teams">
                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                Back to Teams
              </Link>
            </Button>
            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]"
                    disabled={isDeleting}
                  >
                    <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete team</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this team? This action cannot be undone. All team
                      data, members, matches, and statistics will be permanently removed.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => void handleDelete()}
                      className="bg-[var(--blocked)] hover:bg-[var(--blocked)]/90"
                    >
                      Delete Team
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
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
                    maxLength={80}
                    className={cn(errors.name && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && <p className="text-sm text-[var(--blocked)] mt-1">{errors.name}</p>}
                </div>
                <div>
                  <Label htmlFor="shortName">Short Name / Abbreviation</Label>
                  <Input
                    id="shortName"
                    name="shortName"
                    value={formData.shortName}
                    onChange={handleChange}
                    placeholder="e.g., RFC"
                    maxLength={12}
                    className={cn(errors.shortName && "border-[var(--blocked)]")}
                    aria-invalid={!!errors.shortName}
                  />
                  {errors.shortName && (
                    <p className="text-sm text-[var(--blocked)] mt-1">{errors.shortName}</p>
                  )}
                </div>
              </div>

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
                    {tournaments.map((opt) => (
                      <SelectItem key={opt.id} value={opt.id}>
                        {opt.name} ({opt.sportLabel})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {tournaments.length === 0 && (
                  <p className="text-sm text-[var(--warn)] mt-1">
                    No tournaments exist yet. Create a tournament first.
                  </p>
                )}
                {errors.tournamentId && (
                  <p className="text-sm text-[var(--blocked)] mt-1">{errors.tournamentId}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Sport</Label>
                  <div className="flex items-center min-h-[40px] px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bgsunk)] text-sm text-[var(--text-secondary)]">
                    {selectedTournament?.sportLabel ?? "Select a tournament first"}
                  </div>
                  <p className="text-sm text-[var(--text-muted)] mt-1">
                    Sport comes from the selected tournament.
                  </p>
                </div>

                {isStaff ? (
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
                        {TEAM_STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.status && (
                      <p className="text-sm text-[var(--blocked)] mt-1">{errors.status}</p>
                    )}
                  </div>
                ) : (
                  <div>
                    <Label>Status</Label>
                    <div className="flex items-center min-h-[40px]">
                      <StatusChip status={teamStatusChip(statusDb)} label={statusLabel} size="sm" />
                    </div>
                    <p className="text-sm text-[var(--text-muted)] mt-1">
                      An organizer approves new teams.
                    </p>
                  </div>
                )}
              </div>

              {isStaff ? (
                <div>
                  <Label htmlFor="captainId">Team Captain *</Label>
                  <Select
                    value={formData.captainId}
                    onValueChange={(v) => setFormData((prev) => ({ ...prev, captainId: v }))}
                  >
                    <SelectTrigger
                      id="captainId"
                      className={cn(errors.captainId && "border-[var(--blocked)]")}
                      aria-invalid={!!errors.captainId}
                    >
                      <SelectValue placeholder="Select captain" />
                    </SelectTrigger>
                    <SelectContent>
                      {captains.map((opt) => (
                        <SelectItem key={opt.id} value={opt.id}>
                          {opt.name} ({opt.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.captainId && (
                    <p className="text-sm text-[var(--blocked)] mt-1">{errors.captainId}</p>
                  )}
                </div>
              ) : (
                <div>
                  <Label>Team Captain</Label>
                  <div className="flex items-center min-h-[40px] px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bgsunk)] text-sm text-[var(--text-secondary)]">
                    {captainLabel} ({currentUser.email})
                  </div>
                  <p className="text-sm text-[var(--text-muted)] mt-1">You are the captain of this team.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Branding */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Team Logo
              </CardTitle>
              <CardDescription>Optional image for the team</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="logoUrl">Logo URL</Label>
                <Input
                  id="logoUrl"
                  name="logoUrl"
                  value={formData.logoUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                  className={cn(errors.logoUrl && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.logoUrl}
                />
                {errors.logoUrl && (
                  <p className="text-sm text-[var(--blocked)] mt-1">{errors.logoUrl}</p>
                )}
                <p className="text-sm text-[var(--text-muted)] mt-1">URL to the team logo (optional)</p>
              </div>
            </CardContent>
          </Card>

          {/* Squad */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Squad
              </CardTitle>
              <CardDescription>Player limit for this team</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="maxPlayers">Maximum Players *</Label>
                <Input
                  id="maxPlayers"
                  name="maxPlayers"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.maxPlayers}
                  onChange={handleChange}
                  className={cn(errors.maxPlayers && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.maxPlayers}
                />
                {errors.maxPlayers && (
                  <p className="text-sm text-[var(--blocked)] mt-1">{errors.maxPlayers}</p>
                )}
                {selectedTournament && (
                  <p className="text-sm text-[var(--text-muted)] mt-1">
                    Tournament limit: up to {selectedTournament.maxPlayersPerTeam} players per team.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Metadata (edit only) */}
          {isEdit && extra && (
            <Card className="bg-[var(--bgsunk)]/50">
              <CardHeader>
                <CardTitle>Team Statistics</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                <div>
                  <p className="text-[var(--text-muted)]">Members</p>
                  <p className="font-mono text-[var(--text-primary)]">
                    {extra.memberCount} / {formData.maxPlayers}
                  </p>
                </div>
                <div>
                  <p className="text-[var(--text-muted)]">Completed Matches</p>
                  <p className="font-mono text-[var(--text-primary)]">{extra.matchesCount}</p>
                </div>
                <div className="lg:col-span-2">
                  <p className="text-[var(--text-muted)]">Tournament</p>
                  <p className="text-[var(--text-primary)]">
                    {selectedTournament?.name ?? "Unknown tournament"}
                  </p>
                </div>
                <div className="lg:col-span-2">
                  <p className="text-[var(--text-muted)]">Created</p>
                  <p className="font-mono text-[var(--text-primary)]">
                    {new Date(extra.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="lg:col-span-2">
                  <p className="text-[var(--text-muted)]">Last Updated</p>
                  <p className="font-mono text-[var(--text-primary)]">
                    {new Date(extra.updatedAt).toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar - Actions & Preview */}
        <div className="space-y-6">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isSubmitting || isDeleting}
              >
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSubmitting
                  ? isEdit
                    ? "Saving..."
                    : "Creating..."
                  : isEdit
                    ? "Save Changes"
                    : "Create Team"}
              </Button>
              <Button type="button" variant="outline" asChild className="w-full">
                <Link href="/dashboard/teams">
                  <X className="w-4 h-4 mr-2" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
              {canDelete && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      className="w-full"
                      disabled={isDeleting}
                    >
                      <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                      {isDeleting ? "Deleting..." : "Delete Team"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete team</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this team? This action cannot be undone. All
                        team data, members, matches, and statistics will be permanently removed.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => void handleDelete()}
                        className="bg-[var(--blocked)] hover:bg-[var(--blocked)]/90"
                      >
                        Delete Team
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Team Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {showLogoPreview && (
                <div className="text-center">
                  <img
                    src={logoPreview}
                    alt={`${formData.name || "Team"} logo`}
                    onError={() => setLogoError(true)}
                    className="w-24 h-24 mx-auto rounded-full object-cover border border-[var(--border)] mb-4"
                  />
                </div>
              )}
              <div className="text-center">
                <p className="font-heading text-xl font-bold text-[var(--text-primary)]">
                  {formData.name || "Team Name"}
                </p>
                <p className="text-[var(--text-muted)] uppercase tracking-wide text-sm">
                  {formData.shortName || "ABBR"}
                </p>
                <StatusChip
                  status={teamStatusChip(statusDb)}
                  label={statusLabel}
                  size="sm"
                  className="mx-auto mt-2"
                />
              </div>
              <div className="pt-4 border-t border-[var(--border)] space-y-2 text-sm text-[var(--text-muted)]">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  <span>{selectedTournament?.sportLabel ?? "Sport"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isEdit && extra ? extra.memberCount : 1} / {formData.maxPlayers} members
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" aria-hidden="true" />
                  <span>Captain: {isStaff ? captainLabel : currentUser.name}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
            <CardContent className="pt-6">
              <AlertTriangle className="w-5 h-5 text-[var(--warn)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm text-center text-[var(--text-secondary)]">
                Team name must be unique within the tournament. You can add players from the team page
                after you create the team.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
