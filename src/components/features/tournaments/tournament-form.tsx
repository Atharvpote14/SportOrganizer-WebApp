"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  X,
  Calendar,
  Users,
  Trophy,
  DollarSign,
  Hash,
  AlertTriangle,
  Plus,
  Trash2,
  Image as ImageIcon,
  RotateCcw,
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
import {
  FORMAT_OPTIONS,
  SPORT_OPTIONS,
  STATUS_OPTIONS,
  THUMBNAIL_ZOOM_MAX,
  THUMBNAIL_ZOOM_MIN,
  isValidImageUrl,
  type TournamentFormInput,
} from "@/lib/tournaments"
import { TournamentThumbnail } from "@/components/features/tournaments/tournament-thumbnail"
import { ActionLoader } from "@/components/ui/action-loader"
import { createTournament, deleteTournament, updateTournament } from "@/app/dashboard/tournaments/actions"

interface TournamentFormProps {
  mode: "create" | "edit"
  tournamentId?: string
  role: string
  initialData?: TournamentFormInput
  existingTeams?: Array<{ id: string; name: string; shortName: string | null }>
  extra?: {
    createdAt: string
    updatedAt: string
    registrationsCount: number
    matchesCount: number
  }
}

const emptyForm: TournamentFormInput = {
  name: "",
  shortName: "",
  sport: "football",
  format: "knockout",
  status: "draft",
  description: "",
  thumbnailUrl: "",
  thumbnailFocusX: 50,
  thumbnailFocusY: 50,
  thumbnailZoom: 1,
  venue: "",
  address: "",
  city: "",
  state: "",
  country: "India",
  startDate: "",
  endDate: "",
  registrationStart: "",
  registrationEnd: "",
  maxTeams: 16,
  minPlayersPerTeam: 5,
  maxPlayersPerTeam: 18,
  entryFee: 0,
  prizePool: 0,
  rules: "",
  contactEmail: "",
  contactPhone: "",
  isPublic: true,
  allowWaitlist: false,
  requireApproval: true,
}

export default function TournamentForm({
  mode,
  tournamentId,
  role,
  initialData,
  existingTeams = [],
  extra,
}: TournamentFormProps) {
  const router = useRouter()
  const isEdit = mode === "edit"
  const canDelete = isEdit && ["ADMIN", "SUPER_ADMIN"].includes(role)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [formData, setFormData] = React.useState<TournamentFormInput>({
    ...emptyForm,
    ...(initialData ?? {}),
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [newTeams, setNewTeams] = React.useState<Array<{ name: string; shortName: string }>>(
    mode === "create"
      ? [
          { name: "", shortName: "" },
          { name: "", shortName: "" },
        ]
      : []
  )
  const [thumbError, setThumbError] = React.useState(false)
  const previewRef = React.useRef<HTMLDivElement>(null)
  const dragRef = React.useRef<{
    startX: number
    startY: number
    focusX: number
    focusY: number
  } | null>(null)
  const thumbnailPreview = formData.thumbnailUrl.trim()
  const showThumbPreview = Boolean(thumbnailPreview) && isValidImageUrl(thumbnailPreview) && !thumbError
  const zoomSliderValue = Math.min(
    THUMBNAIL_ZOOM_MAX,
    Math.max(THUMBNAIL_ZOOM_MIN, formData.thumbnailZoom || 1)
  )

  const clampFocus = (value: number) =>
    Math.round(Math.min(100, Math.max(0, value)) * 10) / 10

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!showThumbPreview) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      focusX: formData.thumbnailFocusX,
      focusY: formData.thumbnailFocusY,
    }
  }

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const rect = previewRef.current?.getBoundingClientRect()
    if (!drag || !rect || rect.width === 0 || rect.height === 0) return
    const zoom = Math.max(formData.thumbnailZoom, 1)
    const nextX = drag.focusX - ((e.clientX - drag.startX) / rect.width) * (100 / zoom)
    const nextY = drag.focusY - ((e.clientY - drag.startY) / rect.height) * (100 / zoom)
    setFormData((prev) => ({
      ...prev,
      thumbnailFocusX: clampFocus(nextX),
      thumbnailFocusY: clampFocus(nextY),
    }))
  }

  const handleDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const resetCrop = () => {
    setFormData((prev) => ({
      ...prev,
      thumbnailFocusX: 50,
      thumbnailFocusY: 50,
      thumbnailZoom: 1,
    }))
  }

  const addTeamRow = () => {
    setNewTeams((prev) => [...prev, { name: "", shortName: "" }])
  }

  const removeTeamRow = (index: number) => {
    setNewTeams((prev) => prev.filter((_, i) => i !== index))
    if (errors.teams) setErrors((prev) => ({ ...prev, teams: "" }))
  }

  const updateTeamRow = (index: number, field: "name" | "shortName", value: string) => {
    setNewTeams((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)))
    if (errors.teams) setErrors((prev) => ({ ...prev, teams: "" }))
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = "Tournament name is required"
    if (!formData.shortName.trim()) newErrors.shortName = "Short name is required"
    if (!formData.venue.trim()) newErrors.venue = "Venue is required"
    if (formData.thumbnailUrl.trim() && !isValidImageUrl(formData.thumbnailUrl)) {
      newErrors.thumbnailUrl = "Enter a valid image URL starting with http:// or https://"
    }
    if (!formData.startDate) newErrors.startDate = "Start date is required"
    if (!formData.endDate) newErrors.endDate = "End date is required"
    if (!formData.registrationStart) newErrors.registrationStart = "Registration start date is required"
    if (!formData.registrationEnd) newErrors.registrationEnd = "Registration end date is required"
    if (formData.maxTeams < 2) newErrors.maxTeams = "Minimum 2 teams required"
    if (formData.minPlayersPerTeam < 1) newErrors.minPlayersPerTeam = "Minimum 1 player per team required"
    if (formData.maxPlayersPerTeam < formData.minPlayersPerTeam) {
      newErrors.maxPlayersPerTeam = "Must be greater than or equal to min players"
    }
    if (formData.startDate && formData.endDate && new Date(formData.endDate) < new Date(formData.startDate)) {
      newErrors.endDate = "End date must be after start date"
    }
    if (
      formData.registrationStart &&
      formData.registrationEnd &&
      new Date(formData.registrationEnd) < new Date(formData.registrationStart)
    ) {
      newErrors.registrationEnd = "Registration end must be after start"
    }
    if (
      formData.registrationStart &&
      formData.startDate &&
      new Date(formData.registrationStart) > new Date(formData.startDate)
    ) {
      newErrors.registrationStart = "Registration must start before tournament starts"
    }

    const seen = new Set(existingTeams.map((team) => team.name.trim().toLowerCase()))
    const filledTeams = newTeams
      .map((team) => ({ name: team.name.trim(), shortName: team.shortName.trim() }))
      .filter((team) => team.name.length > 0)
    for (const team of filledTeams) {
      const key = team.name.toLowerCase()
      if (seen.has(key)) {
        newErrors.teams = `Team "${team.name}" is listed more than once`
        break
      }
      seen.add(key)
      if (team.name.length > 80) {
        newErrors.teams = "Team name is too long"
        break
      }
    }
    if (!newErrors.teams && existingTeams.length + filledTeams.length > formData.maxTeams) {
      newErrors.teams = `This tournament allows up to ${formData.maxTeams} teams`
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === "number") {
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) || 0 }))
    } else if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }))
    } else {
      setFormData((prev) =>
        name === "thumbnailUrl"
          ? {
              ...prev,
              thumbnailUrl: value,
              thumbnailFocusX: 50,
              thumbnailFocusY: 50,
              thumbnailZoom: 1,
            }
          : { ...prev, [name]: value }
      )
    }
    if (name === "thumbnailUrl") setThumbError(false)
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const teamInputs = newTeams
        .map((team) => ({ name: team.name.trim(), shortName: team.shortName.trim() }))
        .filter((team) => team.name.length > 0)
      const result =
        isEdit && tournamentId
          ? await updateTournament(tournamentId, formData, teamInputs)
          : await createTournament(formData, teamInputs)

      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }

      toast({
        title: isEdit ? "Tournament updated" : "Tournament created",
        description:
          !isEdit && teamInputs.length > 0
            ? `${formData.name} has been created with ${teamInputs.length} teams.`
            : `${formData.name} has been ${isEdit ? "updated" : "created"} successfully.`,
      })
      router.push("/dashboard/tournaments")
      router.refresh()
    } catch (err) {
      console.error("[tournaments] Save failed:", err)
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!tournamentId) return

    setIsDeleting(true)
    try {
      const result = await deleteTournament(tournamentId)
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Tournament deleted", description: "The tournament has been permanently deleted." })
      router.push("/dashboard/tournaments")
      router.refresh()
    } catch (err) {
      console.error("[tournaments] Delete failed:", err)
      toast({ title: "Error", description: "Could not delete the tournament. Please try again.", variant: "destructive" })
    } finally {
      setIsDeleting(false)
    }
  }

  const actionMessage = isDeleting
    ? "Deleting tournament..."
    : isEdit
      ? "Saving changes..."
      : "Creating tournament..."

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ActionLoader show={isSubmitting || isDeleting} message={actionMessage} />
      <PageHeader
        title={isEdit ? "Edit Tournament" : "Create Tournament"}
        description={isEdit ? "Modify tournament details and settings" : "Set up a new tournament with all the necessary details"}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/tournaments">
                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                Back to Tournaments
              </Link>
            </Button>
            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="ghost" className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]" disabled={isDeleting}>
                    <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Tournament</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete &quot;{formData.name}&quot;? This action cannot be undone and will remove all associated registrations, matches, and standings.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => void handleDelete()}
                      className="bg-[var(--blocked)] hover:bg-[var(--blocked)]/90"
                    >
                      Delete Tournament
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
          {/* Thumbnail */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Tournament Thumbnail
              </CardTitle>
              <CardDescription>Paste an image URL to show on tournament cards and the detail page</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="thumbnailUrl">Thumbnail Image URL</Label>
                <Input
                  id="thumbnailUrl"
                  name="thumbnailUrl"
                  type="text"
                  inputMode="url"
                  value={formData.thumbnailUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/tournament-banner.jpg"
                  className={cn(errors.thumbnailUrl && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.thumbnailUrl}
                  aria-describedby={errors.thumbnailUrl ? "thumbnailUrl-error" : undefined}
                />
                {errors.thumbnailUrl && (
                  <p id="thumbnailUrl-error" className="text-sm text-[var(--blocked)] mt-1">{errors.thumbnailUrl}</p>
                )}
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Use a direct link to a JPG, PNG, or WebP image. Leave empty to use the default design.
                </p>
              </div>
              <div>
                <div
                  ref={previewRef}
                  onPointerDown={handleDragStart}
                  onPointerMove={handleDragMove}
                  onPointerUp={handleDragEnd}
                  onPointerCancel={handleDragEnd}
                  className={cn(
                    "relative aspect-video w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-gradient-to-br from-[var(--rail)] to-[var(--bgsunk)]",
                    showThumbPreview && "cursor-grab touch-none select-none active:cursor-grabbing"
                  )}
                >
                  {showThumbPreview ? (
                    <TournamentThumbnail
                      src={thumbnailPreview}
                      alt="Tournament thumbnail preview"
                      focusX={formData.thumbnailFocusX}
                      focusY={formData.thumbnailFocusY}
                      zoom={formData.thumbnailZoom}
                      onError={() => setThumbError(true)}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center px-4 text-center text-sm text-[var(--text-muted)]">
                      {thumbnailPreview && !isValidImageUrl(thumbnailPreview)
                        ? "Enter a valid URL to see the preview"
                        : thumbError
                          ? "Image could not load from this URL"
                          : "Paste an image URL to see the preview"}
                    </div>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Label htmlFor="thumbnailZoom" className="text-xs text-[var(--text-muted)]">
                    Zoom
                  </Label>
                  <input
                    id="thumbnailZoom"
                    type="range"
                    min={THUMBNAIL_ZOOM_MIN}
                    max={THUMBNAIL_ZOOM_MAX}
                    step={0.05}
                    value={zoomSliderValue}
                    disabled={!showThumbPreview}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, thumbnailZoom: Number(e.target.value) }))
                    }
                    className="flex-1 min-w-[140px] accent-[var(--ready)] disabled:opacity-50"
                  />
                  <span className="font-mono text-xs text-[var(--text-muted)] w-12 text-right">
                    {Math.round(zoomSliderValue * 100)}%
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetCrop}
                    disabled={!showThumbPreview}
                  >
                    <RotateCcw className="w-4 h-4 mr-1" aria-hidden="true" />
                    Reset crop
                  </Button>
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  Drag the image to move the crop. Use the Zoom slider to zoom in. The same crop shows on cards and the detail page.
                </p>
              </div>
            </CardContent>
          </Card>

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
                  <Select value={formData.sport} onValueChange={(v) => setFormData((prev) => ({ ...prev, sport: v }))}>
                    <SelectTrigger id="sport">
                      <SelectValue placeholder="Select sport" />
                    </SelectTrigger>
                    <SelectContent>
                      {SPORT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="format">Format *</Label>
                  <Select value={formData.format} onValueChange={(v) => setFormData((prev) => ({ ...prev, format: v }))}>
                    <SelectTrigger id="format">
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      {FORMAT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="status">Status *</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData((prev) => ({ ...prev, status: v }))}>
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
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
                  onChange={(e) => setFormData((prev) => ({ ...prev, allowWaitlist: e.target.checked }))}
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
                  onChange={(e) => setFormData((prev) => ({ ...prev, requireApproval: e.target.checked }))}
                />
                <Label htmlFor="requireApproval" className="cursor-pointer">
                  Require organizer approval for registrations
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Teams (VS Section) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Teams (VS Section)
              </CardTitle>
              <CardDescription>
                Add team names now. They become teams in this tournament and can be chosen for matches (Team A vs Team B).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {existingTeams.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-[var(--text-primary)]">Teams already in this tournament</p>
                  <div className="flex flex-wrap gap-2">
                    {existingTeams.map((team) => (
                      <span
                        key={team.id}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bgsunk)] px-3 py-1 text-sm text-[var(--text-secondary)]"
                      >
                        {team.name}
                        {team.shortName ? (
                          <span className="text-xs text-[var(--text-muted)]">({team.shortName})</span>
                        ) : null}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    To remove a team, open the Teams page for this tournament.
                  </p>
                </div>
              )}

              <div className="space-y-3">
                {newTeams.map((team, index) => (
                  <div
                    key={index}
                    className="grid gap-2 sm:grid-cols-[1fr_140px_auto] sm:items-center"
                  >
                    <Input
                      aria-label={`Team ${index + 1} name`}
                      value={team.name}
                      onChange={(e) => updateTeamRow(index, "name", e.target.value)}
                      placeholder="Team name, e.g., India"
                      maxLength={80}
                    />
                    <Input
                      aria-label={`Team ${index + 1} short name`}
                      value={team.shortName}
                      onChange={(e) => updateTeamRow(index, "shortName", e.target.value)}
                      placeholder="Short name (IND)"
                      maxLength={12}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]"
                      onClick={() => removeTeamRow(index)}
                      aria-label={`Remove team ${index + 1}`}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>

              {errors.teams && (
                <p className="text-sm text-[var(--blocked)]" role="alert">
                  {errors.teams}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button type="button" variant="outline" size="sm" onClick={addTeamRow}>
                  <Plus className="w-4 h-4 mr-1" aria-hidden="true" />
                  Add Team
                </Button>
                <span className="text-xs text-[var(--text-muted)]">
                  {existingTeams.length +
                    newTeams.filter((team) => team.name.trim().length > 0).length}
                  /{formData.maxTeams} teams
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Add at least 2 teams so you can create matches in the VS section. You can add more teams later.
              </p>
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
                  onChange={(e) => setFormData((prev) => ({ ...prev, isPublic: e.target.checked }))}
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
              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting || isDeleting}>
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSubmitting ? (isEdit ? "Saving..." : "Creating...") : (isEdit ? "Save Changes" : "Create Tournament")}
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
                  label={STATUS_OPTIONS.find((s) => s.value === formData.status)?.label || formData.status}
                  size="lg"
                />
              </div>
              <div className="pt-4 border-t border-[var(--border)]">
                <p className="text-sm font-medium text-[var(--text-primary)]">{formData.name || "Tournament Name"}</p>
                <p className="text-sm text-[var(--text-muted)]">
                  {formData.sport ? SPORT_OPTIONS.find((s) => s.value === formData.sport)?.label : "Sport"}
                </p>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  {formData.startDate ? new Date(formData.startDate).toLocaleDateString() : "Start Date"} -{" "}
                  {formData.endDate ? new Date(formData.endDate).toLocaleDateString() : "End Date"}
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  {formData.venue || "Venue"}
                </p>
              </div>
              {extra && (
                <div className="pt-4 border-t border-[var(--border)]">
                  <p className="text-xs text-[var(--text-muted)]">Created: {new Date(extra.createdAt).toLocaleDateString()}</p>
                  <p className="text-xs text-[var(--text-muted)]">Updated: {new Date(extra.updatedAt).toLocaleDateString()}</p>
                  <p className="text-xs text-[var(--text-muted)]">Registrations: {extra.registrationsCount}/{formData.maxTeams}</p>
                  <p className="text-xs text-[var(--text-muted)]">Matches: {extra.matchesCount}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
            <CardContent className="pt-6">
              <AlertTriangle className="w-5 h-5 text-[var(--warn)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm text-center text-[var(--text-secondary)]">
                {isEdit
                  ? "Changing tournament dates or format after registrations open may affect registered teams. Notify participants of any changes."
                  : "Once created, tournament dates and format cannot be easily changed if registrations have started."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
