"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  User,
  Mail,
  Shield,
  Settings,
  Save,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip, type StatusVariant } from "@/components/ui/status-chip"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { cn, formatDate } from "@/lib/utils"
import { savePreferences, saveProfile, saveSports } from "@/app/dashboard/profile/actions"

export interface ProfileUser {
  id: string
  name: string
  email: string
  image: string | null
  role: string
  createdAt: string
  phone: string
  dateOfBirth: string
  address: string
  bio: string
  sport: string
  position: string
  jerseyNumber: string
  experience: string
  emergencyContact: string
  medicalInfo: string
  preferences: {
    darkMode: boolean
    compactView: boolean
    autoRefresh: boolean
    emailNotifs: boolean
    pushNotifs: boolean
    matchReminders: boolean
    resultUpdates: boolean
    announcements: boolean
    marketing: boolean
    frequency: string
    quietHours: string
  }
}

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

const positionOptions = [
  { value: "goalkeeper", label: "Goalkeeper" },
  { value: "defender", label: "Defender" },
  { value: "midfielder", label: "Midfielder" },
  { value: "forward", label: "Forward" },
  { value: "captain", label: "Captain" },
  { value: "coach", label: "Coach" },
  { value: "manager", label: "Team Manager" },
  { value: "physio", label: "Physiotherapist" },
  { value: "other", label: "Other" },
]

const roleLabels: Record<string, string> = {
  STUDENT: "Student",
  ORGANIZER: "Organizer",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super Admin",
}

const roleColors: Record<string, StatusVariant> = {
  STUDENT: "info",
  ORGANIZER: "ready",
  ADMIN: "warn",
  SUPER_ADMIN: "blocked",
}

type TabId = "profile" | "sports" | "preferences" | "notifications"
type PrefKey = keyof ProfileUser["preferences"]

export function ProfileForm({ profile }: { profile: ProfileUser }) {
  const router = useRouter()
  const [activeTab, setActiveTab] = React.useState<TabId>("profile")
  const [savingTab, setSavingTab] = React.useState<TabId | null>(null)
  const [savedTab, setSavedTab] = React.useState<TabId | null>(null)
  const [message, setMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null)
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  // Sync local form when server data refreshes.
  React.useEffect(() => {
    setFormData({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      dateOfBirth: profile.dateOfBirth,
      address: profile.address,
      bio: profile.bio,
      emergencyContact: profile.emergencyContact,
      medicalInfo: profile.medicalInfo,
      sport: profile.sport,
      position: profile.position,
      jerseyNumber: profile.jerseyNumber,
      experience: profile.experience,
      preferences: { ...profile.preferences },
    })
  }, [profile])

  const [formData, setFormData] = React.useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    dateOfBirth: profile.dateOfBirth,
    address: profile.address,
    bio: profile.bio,
    emergencyContact: profile.emergencyContact,
    medicalInfo: profile.medicalInfo,
    sport: profile.sport,
    position: profile.position,
    jerseyNumber: profile.jerseyNumber,
    experience: profile.experience,
    preferences: { ...profile.preferences },
  })

  const validateProfile = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = "Name is required"
    if (formData.phone && !/^[+]?[0-9\s\-().]{7,20}$/.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid phone number"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const setPref = <K extends PrefKey>(key: K, value: ProfileUser["preferences"][K]) => {
    setFormData((prev) => ({ ...prev, preferences: { ...prev.preferences, [key]: value } }))
  }

  const handleSave = async (tab: TabId) => {
    if (tab === "profile" && !validateProfile()) return
    setSavingTab(tab)
    setMessage(null)

    try {
      let result: { ok: true } | { ok: false; error: string }

      if (tab === "profile") {
        result = await saveProfile({
          name: formData.name,
          phone: formData.phone,
          dateOfBirth: formData.dateOfBirth,
          address: formData.address,
          bio: formData.bio,
          emergencyContact: formData.emergencyContact,
          medicalInfo: formData.medicalInfo,
        })
      } else if (tab === "sports") {
        result = await saveSports({
          sport: formData.sport,
          position: formData.position,
          jerseyNumber: formData.jerseyNumber,
          experience: formData.experience,
        })
      } else if (tab === "preferences") {
        result = await savePreferences({
          darkMode: formData.preferences.darkMode,
          compactView: formData.preferences.compactView,
          autoRefresh: formData.preferences.autoRefresh,
          emailNotifs: formData.preferences.emailNotifs,
          pushNotifs: formData.preferences.pushNotifs,
        })
      } else {
        result = await savePreferences({
          matchReminders: formData.preferences.matchReminders,
          resultUpdates: formData.preferences.resultUpdates,
          announcements: formData.preferences.announcements,
          marketing: formData.preferences.marketing,
          frequency: formData.preferences.frequency,
          quietHours: formData.preferences.quietHours,
        })
      }

      if (result.ok) {
        setSavedTab(tab)
        setMessage({ type: "success", text: "Changes saved to your profile." })
        router.refresh()
        setTimeout(() => setSavedTab(null), 3000)
      } else {
        setMessage({ type: "error", text: result.error })
      }
    } catch {
      setMessage({ type: "error", text: "Could not save changes. Please try again." })
    } finally {
      setSavingTab(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your personal information, preferences, and account settings"
      />

      {message && (
        <div
          className={
            message.type === "success"
              ? "flex items-center gap-2 rounded-lg border border-[var(--ready)]/30 bg-[var(--ready-10)] px-4 py-3 text-sm text-[var(--ready-text)]"
              : "flex items-center gap-2 rounded-lg border border-[var(--blocked)]/30 bg-[var(--blocked-10)] px-4 py-3 text-sm text-[var(--blocked-text)]"
          }
          role="status"
        >
          {message.type === "success" ? (
            <CheckCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          {message.text}
        </div>
      )}

      {/* Profile Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile.image || undefined} alt={formData.name} />
              <AvatarFallback className="text-3xl font-heading">
                {(formData.name || "U").charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="font-heading text-2xl font-bold text-[var(--text-primary)]">{formData.name || "User"}</h2>
              <p className="text-[var(--text-muted)]">{profile.email}</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-3">
                <StatusChip variant={roleColors[profile.role] || "info"} size="sm">
                  {roleLabels[profile.role] || profile.role}
                </StatusChip>
                <span className="text-sm text-[var(--text-muted)]">Joined {formatDate(profile.createdAt)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="border-b border-[var(--border)]">
        <nav className="flex gap-1 overflow-x-auto" role="tablist">
          {(
            [
              { id: "profile", label: "Profile", icon: User },
              { id: "sports", label: "Sports Info", icon: Shield },
              { id: "preferences", label: "Preferences", icon: Settings },
              { id: "notifications", label: "Notifications", icon: Mail },
            ] as Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }>
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium border-b-2 rounded-t-lg transition-all",
                activeTab === tab.id
                  ? "border-[var(--ready)] text-[var(--ready)]"
                  : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border)]"
              )}
            >
              <tab.icon className="w-4 h-4" aria-hidden="true" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">
        {activeTab === "profile" && (
          <form onSubmit={(e) => { e.preventDefault(); handleSave("profile") }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Personal Information
                </CardTitle>
                <CardDescription>Your basic profile details visible to other participants</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input id="name" name="name" value={formData.name} onChange={handleChange} className={cn(errors.name && "border-[var(--blocked)]")} aria-invalid={!!errors.name} />
                    {errors.name && <p className="text-sm text-[var(--blocked)] mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" name="email" type="email" value={formData.email} disabled className="bg-[var(--bgsunk)]" />
                    <p className="text-xs text-[var(--text-muted)] mt-1">This is the email from your Google account.</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} placeholder="+91 98765 43210" className={cn(errors.phone && "border-[var(--blocked)]")} aria-invalid={!!errors.phone} />
                    {errors.phone && <p className="text-sm text-[var(--blocked)] mt-1">{errors.phone}</p>}
                  </div>
                  <div>
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <Input id="dateOfBirth" name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleChange} />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea id="address" name="address" value={formData.address} onChange={handleChange} placeholder="Your residential address" rows={2} />
                </div>

                <div>
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea id="bio" name="bio" value={formData.bio} onChange={handleChange} placeholder="Tell us about yourself..." rows={3} />
                  <p className="text-xs text-[var(--text-muted)] mt-1">This is visible on your public profile.</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-[var(--warn)]" aria-hidden="true" />
                  Emergency Contact
                </CardTitle>
                <CardDescription>Emergency contact information for tournament safety</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="emergencyContact">Emergency Contact</Label>
                  <Input id="emergencyContact" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} placeholder="Name - Phone Number" />
                </div>
                <div>
                  <Label htmlFor="medicalInfo">Medical Information</Label>
                  <Textarea id="medicalInfo" name="medicalInfo" value={formData.medicalInfo} onChange={handleChange} placeholder="Allergies, conditions, medications..." rows={2} />
                  <p className="text-xs text-[var(--text-muted)] mt-1">Only visible to tournament organizers and medical staff.</p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={savingTab !== null} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {savingTab === "profile" ? "Saving..." : "Save Profile"}
              </Button>
              {savedTab === "profile" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}

        {activeTab === "sports" && (
          <form onSubmit={(e) => { e.preventDefault(); handleSave("sports") }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Sports Profile
                </CardTitle>
                <CardDescription>Your sports preferences and playing information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <Label htmlFor="sport">Primary Sport</Label>
                    <Select value={formData.sport} onValueChange={(v) => setFormData((prev) => ({ ...prev, sport: v }))}>
                      <SelectTrigger id="sport">
                        <SelectValue placeholder="Select sport" />
                      </SelectTrigger>
                      <SelectContent>
                        {sportOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="position">Preferred Position</Label>
                    <Select value={formData.position} onValueChange={(v) => setFormData((prev) => ({ ...prev, position: v }))}>
                      <SelectTrigger id="position">
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                      <SelectContent>
                        {positionOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="jerseyNumber">Jersey Number</Label>
                    <Input id="jerseyNumber" name="jerseyNumber" value={formData.jerseyNumber} onChange={handleChange} placeholder="e.g., 10" />
                  </div>
                </div>

                <div>
                  <Label htmlFor="experience">Playing Experience</Label>
                  <Textarea id="experience" name="experience" value={formData.experience} onChange={handleChange} placeholder="Years of experience, achievements, previous teams..." rows={3} />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={savingTab !== null} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {savingTab === "sports" ? "Saving..." : "Save Sports Info"}
              </Button>
              {savedTab === "sports" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}

        {activeTab === "preferences" && (
          <form onSubmit={(e) => { e.preventDefault(); handleSave("preferences") }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Display Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Dark Mode</p>
                    <p className="text-sm text-[var(--text-muted)]">Use dark theme across the platform</p>
                  </div>
                  <Switch id="darkMode" name="darkMode" checked={formData.preferences.darkMode} onCheckedChange={(checked) => setPref("darkMode", checked)} />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Compact View</p>
                    <p className="text-sm text-[var(--text-muted)]">Reduce spacing for more content density</p>
                  </div>
                  <Switch id="compactView" name="compactView" checked={formData.preferences.compactView} onCheckedChange={(checked) => setPref("compactView", checked)} />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Auto-refresh Dashboard</p>
                    <p className="text-sm text-[var(--text-muted)]">Automatically update live data</p>
                  </div>
                  <Switch id="autoRefresh" name="autoRefresh" checked={formData.preferences.autoRefresh} onCheckedChange={(checked) => setPref("autoRefresh", checked)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
                  Communication Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-[var(--text-muted)]">Receive updates via email</p>
                  </div>
                  <Switch id="emailNotifs" name="emailNotifs" checked={formData.preferences.emailNotifs} onCheckedChange={(checked) => setPref("emailNotifs", checked)} />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Push Notifications</p>
                    <p className="text-sm text-[var(--text-muted)]">Receive browser push notifications</p>
                  </div>
                  <Switch id="pushNotifs" name="pushNotifs" checked={formData.preferences.pushNotifs} onCheckedChange={(checked) => setPref("pushNotifs", checked)} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-[var(--warn)]/30 bg-[var(--warn-10)]/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-[var(--warn)]" aria-hidden="true" />
                  Danger Zone
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-[var(--text-secondary)]">Account deletion is not available from this page. Contact an administrator.</p>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={savingTab !== null} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {savingTab === "preferences" ? "Saving..." : "Save Preferences"}
              </Button>
              {savedTab === "preferences" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}

        {activeTab === "notifications" && (
          <form onSubmit={(e) => { e.preventDefault(); handleSave("notifications") }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Tournament Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Match Reminders</p>
                    <p className="text-sm text-[var(--text-muted)]">Get notified before your matches start</p>
                  </div>
                  <Switch id="matchReminders" name="matchReminders" checked={formData.preferences.matchReminders} onCheckedChange={(checked) => setPref("matchReminders", checked)} />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Result Updates</p>
                    <p className="text-sm text-[var(--text-muted)]">Get notified when match results are published</p>
                  </div>
                  <Switch id="resultUpdates" name="resultUpdates" checked={formData.preferences.resultUpdates} onCheckedChange={(checked) => setPref("resultUpdates", checked)} />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Announcements</p>
                    <p className="text-sm text-[var(--text-muted)]">Get notified of new tournament announcements</p>
                  </div>
                  <Switch id="announcements" name="announcements" checked={formData.preferences.announcements} onCheckedChange={(checked) => setPref("announcements", checked)} />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Marketing Emails</p>
                    <p className="text-sm text-[var(--text-muted)]">Receive promotional content and updates</p>
                  </div>
                  <Switch id="marketing" name="marketing" checked={formData.preferences.marketing} onCheckedChange={(checked) => setPref("marketing", checked)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
                  Notification Frequency
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="frequency">Email Digest Frequency</Label>
                  <Select value={formData.preferences.frequency} onValueChange={(v) => setPref("frequency", v)}>
                    <SelectTrigger id="frequency">
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="instant">Instant (as they happen)</SelectItem>
                      <SelectItem value="hourly">Hourly digest</SelectItem>
                      <SelectItem value="daily">Daily digest</SelectItem>
                      <SelectItem value="weekly">Weekly digest</SelectItem>
                      <SelectItem value="never">Never</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="quietHours">Quiet Hours</Label>
                  <Input
                    id="quietHours"
                    name="quietHours"
                    type="text"
                    placeholder="e.g., 10:00 PM - 7:00 AM"
                    value={formData.preferences.quietHours}
                    onChange={(e) => setPref("quietHours", e.target.value)}
                  />
                  <p className="text-xs text-[var(--text-muted)] mt-1">No notifications during these hours (except urgent)</p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={savingTab !== null} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {savingTab === "notifications" ? "Saving..." : "Save Notification Settings"}
              </Button>
              {savedTab === "notifications" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
