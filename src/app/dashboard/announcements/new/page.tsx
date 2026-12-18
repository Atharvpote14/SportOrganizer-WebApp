"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { ArrowLeft, Save, X, Megaphone, Calendar, Bell, AlertTriangle, Globe, Pin } from "lucide-react"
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

const mockTournaments = [
  { id: "1", name: "Inter-College Football Championship 2025" },
  { id: "2", name: "Basketball League 2025" },
  { id: "3", name: "Cricket Premier Cup" },
  { id: "4", name: "Volleyball Championship" },
]

const announcementTypes = [
  { value: "general", label: "General", icon: Megaphone },
  { value: "schedule", label: "Schedule Change", icon: Calendar },
  { value: "result", label: "Result Update", icon: AlertTriangle },
  { value: "registration", label: "Registration", icon: Bell },
  { value: "emergency", label: "Emergency", icon: AlertTriangle },
  { value: "maintenance", label: "Maintenance", icon: AlertTriangle },
]

const priorityOptions = [
  { value: "low", label: "Low", icon: "info" },
  { value: "normal", label: "Normal", icon: "info" },
  { value: "high", label: "High", icon: AlertTriangle },
  { value: "urgent", label: "Urgent", icon: AlertTriangle },
]

const statusOptions = [
  { value: "draft", label: "Draft" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
]

export default function NewAnnouncementPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const [formData, setFormData] = React.useState({
    tournamentId: "",
    type: "general",
    title: "",
    content: "",
    priority: "normal",
    status: "draft",
    isPinned: false,
    isPublic: true,
    publishAt: "",
    expireAt: "",
    targetAudience: "all",
  })

  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.tournamentId) newErrors.tournamentId = "Tournament is required"
    if (!formData.title.trim()) newErrors.title = "Title is required"
    if (!formData.content.trim()) newErrors.content = "Content is required"
    if (formData.publishAt && formData.expireAt && new Date(formData.publishAt) >= new Date(formData.expireAt)) {
      newErrors.expireAt = "Expiry must be after publish date"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === "checkbox") {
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
      toast({ title: "Announcement created", description: `"${formData.title}" has been ${formData.status === "published" ? "published" : "saved as draft"}.` })
      router.push("/dashboard/announcements")
      router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to create announcement. Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const tournamentName = mockTournaments.find(t => t.id === formData.tournamentId)?.name
  const typeInfo = announcementTypes.find(t => t.value === formData.type)
  const priorityInfo = priorityOptions.find(p => p.value === formData.priority)

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Create Announcement"
        description="Publish updates and notifications for tournaments"
        action={
          <Button variant="outline" asChild>
            <Link href="/dashboard/announcements">
              <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
              Back to Announcements
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tournament Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Tournament & Type
              </CardTitle>
              <CardDescription>Select tournament and announcement type</CardDescription>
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
                <Label>Announcement Type *</Label>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {announcementTypes.map(type => (
                    <label
                      key={type.value}
                      className={cn(
                        "relative flex items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all",
                        formData.type === type.value
                          ? "border-[var(--ready)] bg-[var(--ready-10)]"
                          : "border-[var(--border)] hover:border-[var(--ready)]/50"
                      )}
                    >
                      <input
                        type="radio"
                        name="type"
                        value={type.value}
                        checked={formData.type === type.value}
                        onChange={e => setFormData(prev => ({ ...prev, type: e.target.value }))}
                        className="sr-only"
                      />
                      <div className="flex flex-col items-center gap-2">
                        <type.icon className={cn("w-6 h-6", formData.type === type.value ? "text-[var(--ready)]" : "text-[var(--text-muted)]")} aria-hidden="true" />
                        <span className="text-sm font-medium">{type.label}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Title & Content */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Content
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter announcement title"
                  className={cn(errors.title && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.title}
                />
                {errors.title && <p className="text-sm text-[var(--blocked)] mt-1">{errors.title}</p>}
              </div>

              <div>
                <Label htmlFor="content">Content *</Label>
                <Textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Write your announcement content here..."
                  rows={6}
                  className={cn(errors.content && "border-[var(--blocked)]")}
                  aria-invalid={!!errors.content}
                />
                {errors.content && <p className="text-sm text-[var(--blocked)] mt-1">{errors.content}</p>}
                <p className="text-xs text-[var(--text-muted)]">Supports basic formatting. Keep it concise and clear.</p>
              </div>
            </CardContent>
          </Card>

          {/* Priority & Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[var(--warn)]" aria-hidden="true" />
                Priority & Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="priority">Priority *</Label>
                  <Select value={formData.priority} onValueChange={v => setFormData(prev => ({ ...prev, priority: v }))}>
                    <SelectTrigger id="priority">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      {priorityOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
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
            </CardContent>
          </Card>

          {/* Scheduling */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
                Scheduling
              </CardTitle>
              <CardDescription>Set when the announcement goes live and expires</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="publishAt">Publish At</Label>
                  <Input
                    id="publishAt"
                    name="publishAt"
                    type="datetime-local"
                    value={formData.publishAt}
                    onChange={handleChange}
                    placeholder="Publish immediately"
                  />
                  <p className="text-xs text-[var(--text-muted)] mt-1">Leave empty to publish immediately</p>
                </div>
                <div>
                  <Label htmlFor="expireAt">Expire At</Label>
                  <Input
                    id="expireAt"
                    name="expireAt"
                    type="datetime-local"
                    value={formData.expireAt}
                    onChange={handleChange}
                    placeholder="Never expires"
                  />
                  <p className="text-xs text-[var(--text-muted)] mt-1">Leave empty for no expiry</p>
                </div>
              </div>
              {errors.expireAt && <p className="text-sm text-[var(--blocked)]">{errors.expireAt}</p>}
            </CardContent>
          </Card>

          {/* Visibility & Targeting */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-[var(--info)]" aria-hidden="true" />
                Visibility & Targeting
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <Switch
                    id="isPublic"
                    name="isPublic"
                    checked={formData.isPublic}
                    onCheckedChange={checked => setFormData(prev => ({ ...prev, isPublic: checked }))}
                  />
                  <Label htmlFor="isPublic" className="cursor-pointer">
                    <span className="font-medium">Public</span>
                    <p className="text-xs text-[var(--text-muted)]">Visible to all tournament participants</p>
                  </Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    id="isPinned"
                    name="isPinned"
                    checked={formData.isPinned}
                    onCheckedChange={checked => setFormData(prev => ({ ...prev, isPinned: checked }))}
                  />
                  <Label htmlFor="isPinned" className="cursor-pointer">
                    <span className="font-medium">Pinned</span>
                    <p className="text-xs text-[var(--text-muted)]">Show at top of announcements list</p>
                  </Label>
                </div>
              </div>

              <div>
                <Label htmlFor="targetAudience">Target Audience</Label>
                <Select value={formData.targetAudience} onValueChange={v => setFormData(prev => ({ ...prev, targetAudience: v }))}>
                  <SelectTrigger id="targetAudience">
                    <SelectValue placeholder="Select audience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Participants</SelectItem>
                    <SelectItem value="players">Players Only</SelectItem>
                    <SelectItem value="officials">Officials Only</SelectItem>
                    <SelectItem value="organizers">Organizers Only</SelectItem>
                    <SelectItem value="teams">Team Captains</SelectItem>
                  </SelectContent>
                </Select>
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
              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSubmitting ? "Creating..." : "Create Announcement"}
              </Button>
              <Button type="button" variant="outline" asChild className="w-full">
                <Link href="/dashboard/announcements">
                  <X className="w-4 h-4 mr-2" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                    formData.priority === "urgent" || formData.priority === "high"
                      ? "bg-[var(--blocked-10)] text-[var(--blocked)]"
                      : "bg-[var(--ready-10)] text-[var(--ready)]"
                  )}>
                    {typeInfo?.icon && React.createElement(typeInfo.icon, { className: "w-5 h-5" })}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-medium text-[var(--text-primary)] truncate">{formData.title || "Announcement Title"}</h4>
                      {formData.isPinned && <Pin className="w-3 h-3 text-[var(--accent)]" aria-label="Pinned" />}
                      <StatusChip variant={formData.status === "published" ? "ready" : formData.status === "scheduled" ? "info" : "waiting"} size="sm">
                        {statusOptions.find(s => s.value === formData.status)?.label}
                      </StatusChip>
                      <StatusChip variant={formData.priority === "urgent" || formData.priority === "high" ? "blocked" : "info"} size="sm">
                        {priorityInfo?.label}
                      </StatusChip>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-3">{formData.content || "Announcement content will appear here..."}</p>
                    <div className="flex items-center gap-4 text-xs text-[var(--text-muted)] mt-2">
                      {tournamentName && (
                        <span className="flex items-center gap-1">
                          <Megaphone className="w-3 h-3" aria-hidden="true" />
                          {tournamentName}
                        </span>
                      )}
                      {formData.publishAt && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" aria-hidden="true" />
                          {new Date(formData.publishAt).toLocaleDateString()}
                        </span>
                      )}
                      {formData.isPublic && (
                        <span className="flex items-center gap-1">
                          <Globe className="w-3 h-3" aria-hidden="true" />
                          Public
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
            <CardContent className="pt-6">
              <AlertTriangle className="w-5 h-5 text-[var(--warn)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm text-center text-[var(--text-secondary)]">
                Draft announcements are only visible to organizers. Published announcements are sent to the target audience immediately (or at the scheduled time). Pinned announcements stay at the top of the list.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}