"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { User, Mail, Lock, Shield, Bell, Palette, Globe, Database, Trash2, Save, CheckCircle, AlertTriangle, Key, Smartphone, QrCode } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip } from "@/components/ui/status-chip"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog"

const languageOptions = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "hi", label: "Hindi" },
  { value: "zh", label: "Chinese" },
]

const themeOptions = [
  { value: "system", label: "System", description: "Matches your OS preference" },
  { value: "light", label: "Light", description: "Always use light theme" },
  { value: "dark", label: "Dark", description: "Always use dark theme" },
]

const timezoneOptions = [
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)" },
  { value: "Asia/Kolkata", label: "India (IST)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
]

export default function SettingsPage() {
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [activeTab, setActiveTab] = React.useState<"account" | "security" | "appearance" | "notifications" | "data" | "integrations">("account")
  const [isSaving, setIsSaving] = React.useState(false)
  const [savedTab, setSavedTab] = React.useState<string | null>(null)

  const [settings, setSettings] = React.useState({
    // Account
    email: "user@university.edu",
    username: "alexjohnson",
    language: "en",
    timezone: "America/New_York",
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12h",
    // Security
    twoFactorEnabled: false,
    twoFactorMethod: "authenticator",
    sessionTimeout: "30",
    loginAlerts: true,
    // Appearance
    theme: "system",
    compactMode: false,
    animations: true,
    reducedMotion: false,
    highContrast: false,
    // Notifications
    emailNotifications: true,
    pushNotifications: true,
    desktopNotifications: true,
    soundEnabled: true,
    quietHoursStart: "22:00",
    quietHoursEnd: "07:00",
    // Data
    dataRetention: "365",
    autoExport: false,
    exportFormat: "json",
    // Integrations
    calendarSync: false,
    calendarProvider: "google",
    slackIntegration: false,
    webhookUrl: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === "checkbox") {
      setSettings(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }))
    } else {
      setSettings(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSave = async (tab: string) => {
    setIsSaving(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      setSavedTab(tab)
      toast({ title: "Saved", description: `${tab.charAt(0).toUpperCase() + tab.slice(1)} settings updated.` })
      setTimeout(() => setSavedTab(null), 3000)
    } catch {
      toast({ title: "Error", description: "Failed to save. Please try again.", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  const tabs = [
    { id: "account", label: "Account", icon: User },
    { id: "security", label: "Security", icon: Shield },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "data", label: "Data & Privacy", icon: Database },
    { id: "integrations", label: "Integrations", icon: Globe },
  ]

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings"
        description="Manage your account, security, appearance, and preferences"
      />

      {/* Tabs */}
      <div className="border-b border-[var(--border)] overflow-x-auto">
        <nav className="flex gap-1 min-w-max" role="tablist">
          {tabs.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 rounded-t-lg transition-all whitespace-nowrap",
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
        {/* Account Tab */}
        {activeTab === "account" && (
          <form onSubmit={e => { e.preventDefault(); handleSave("account"); }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Account Information
                </CardTitle>
                <CardDescription>Basic account details and profile settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" name="email" type="email" value={settings.email} onChange={handleChange} disabled className="bg-[var(--bgsunk)]" />
                    <p className="text-xs text-[var(--text-muted)] mt-1">Email cannot be changed here. Contact support.</p>
                  </div>
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" name="username" value={settings.username} onChange={handleChange} placeholder="username" />
                    <p className="text-xs text-[var(--text-muted)] mt-1">Unique identifier for mentions and profile URL</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="language">Language</Label>
                    <Select value={settings.language} onValueChange={v => setSettings(prev => ({ ...prev, language: v }))}>
                      <SelectTrigger id="language">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        {languageOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="timezone">Timezone</Label>
                    <Select value={settings.timezone} onValueChange={v => setSettings(prev => ({ ...prev, timezone: v }))}>
                      <SelectTrigger id="timezone">
                        <SelectValue placeholder="Select timezone" />
                      </SelectTrigger>
                      <SelectContent>
                        {timezoneOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="dateFormat">Date Format</Label>
                    <Select value={settings.dateFormat} onValueChange={v => setSettings(prev => ({ ...prev, dateFormat: v }))}>
                      <SelectTrigger id="dateFormat">
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MM/DD/YYYY">MM/DD/YYYY (US)</SelectItem>
                        <SelectItem value="DD/MM/YYYY">DD/MM/YYYY (UK/EU)</SelectItem>
                        <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (ISO)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="timeFormat">Time Format</Label>
                    <Select value={settings.timeFormat} onValueChange={v => setSettings(prev => ({ ...prev, timeFormat: v }))}>
                      <SelectTrigger id="timeFormat">
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="12h">12 Hour (AM/PM)</SelectItem>
                        <SelectItem value="24h">24 Hour</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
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
                <p className="text-sm text-[var(--text-secondary)]">These actions are irreversible. Please proceed with caution.</p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">Delete Account</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete your account, all tournament data, registrations, and history. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction>Delete Account</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={isSaving} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSaving ? "Saving..." : "Save Account Settings"}
              </Button>
              {savedTab === "account" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}

        {/* Security Tab */}
        {activeTab === "security" && (
          <form onSubmit={e => { e.preventDefault(); handleSave("security"); }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Two-Factor Authentication
                </CardTitle>
                <CardDescription>Add an extra layer of security to your account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-[var(--text-muted)]">Require a verification code when signing in</p>
                  </div>
                  <Switch
                    id="twoFactorEnabled"
                    name="twoFactorEnabled"
                    checked={settings.twoFactorEnabled}
                    onCheckedChange={checked => setSettings(prev => ({ ...prev, twoFactorEnabled: checked }))}
                  />
                </div>
                <Separator />
                {settings.twoFactorEnabled && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="twoFactorMethod">2FA Method</Label>
                      <Select value={settings.twoFactorMethod} onValueChange={v => setSettings(prev => ({ ...prev, twoFactorMethod: v }))}>
                        <SelectTrigger id="twoFactorMethod">
                          <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="authenticator">Authenticator App (TOTP)</SelectItem>
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-4">
                      <Button variant="outline" size="sm"><QrCode className="w-4 h-4 mr-2" /> View QR Code</Button>
                      <Button variant="outline" size="sm"><Key className="w-4 h-4 mr-2" /> Backup Codes</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Session Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                    <Select value={settings.sessionTimeout} onValueChange={v => setSettings(prev => ({ ...prev, sessionTimeout: v }))}>
                      <SelectTrigger id="sessionTimeout">
                        <SelectValue placeholder="Select timeout" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                        <SelectItem value="480">8 hours</SelectItem>
                        <SelectItem value="1440">24 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Login Alerts</p>
                      <p className="text-sm text-[var(--text-muted)]">Get notified of new sign-ins</p>
                    </div>
                    <Switch id="loginAlerts" name="loginAlerts" checked={settings.loginAlerts} onCheckedChange={checked => setSettings(prev => ({ ...prev, loginAlerts: checked }))} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Active Sessions
                </CardTitle>
                <CardDescription>Manage your active login sessions across devices</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-[var(--bgsunk)] rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--ready-10)] flex items-center justify-center">
                      <Smartphone className="w-5 h-5 text-[var(--ready)]" />
                    </div>
                    <div>
                      <p className="font-medium">Current Session</p>
                      <p className="text-sm text-[var(--text-muted)]">Chrome on Windows • Active now</p>
                    </div>
                  </div>
                  <StatusChip variant="ready" size="sm">Current</StatusChip>
                </div>
                <div className="flex items-center justify-between p-3 bg-[var(--bgsunk)] rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--info-10)] flex items-center justify-center">
                      <Smartphone className="w-5 h-5 text-[var(--info)]" />
                    </div>
                    <div>
                      <p className="font-medium">Mobile App</p>
                      <p className="text-sm text-[var(--text-muted)]">iOS • Last active 2 hours ago</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-[var(--blocked)]">Revoke</Button>
                </div>
                <Button variant="outline" size="sm" className="w-full">Revoke All Other Sessions</Button>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={isSaving} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSaving ? "Saving..." : "Save Security Settings"}
              </Button>
              {savedTab === "security" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}

        {/* Appearance Tab */}
        {activeTab === "appearance" && (
          <form onSubmit={e => { e.preventDefault(); handleSave("appearance"); }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Theme
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  {themeOptions.map(theme => (
                    <label
                      key={theme.value}
                      className={cn(
                        "relative p-4 border-2 rounded-xl cursor-pointer transition-all text-left",
                        settings.theme === theme.value
                          ? "border-[var(--ready)] bg-[var(--ready-10)]"
                          : "border-[var(--border)] hover:border-[var(--ready)]/50"
                      )}
                    >
                      <input
                        type="radio"
                        name="theme"
                        value={theme.value}
                        checked={settings.theme === theme.value}
                        onChange={e => setSettings(prev => ({ ...prev, theme: e.target.value }))}
                        className="sr-only"
                      />
                      <div className="font-medium">{theme.label}</div>
                      <div className="text-sm text-[var(--text-muted)] mt-1">{theme.description}</div>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Display Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Compact Mode</p>
                    <p className="text-sm text-[var(--text-muted)]">Reduce spacing for more content density</p>
                  </div>
                  <Switch id="compactMode" name="compactMode" checked={settings.compactMode} onCheckedChange={checked => setSettings(prev => ({ ...prev, compactMode: checked }))} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Animations</p>
                    <p className="text-sm text-[var(--text-muted)]">Enable UI animations and transitions</p>
                  </div>
                  <Switch id="animations" name="animations" checked={settings.animations} onCheckedChange={checked => setSettings(prev => ({ ...prev, animations: checked }))} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Reduced Motion</p>
                    <p className="text-sm text-[var(--text-muted)]">Minimize motion for accessibility</p>
                  </div>
                  <Switch id="reducedMotion" name="reducedMotion" checked={settings.reducedMotion} onCheckedChange={checked => setSettings(prev => ({ ...prev, reducedMotion: checked }))} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">High Contrast</p>
                    <p className="text-sm text-[var(--text-muted)]">Increase contrast for better visibility</p>
                  </div>
                  <Switch id="highContrast" name="highContrast" checked={settings.highContrast} onCheckedChange={checked => setSettings(prev => ({ ...prev, highContrast: checked }))} />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={isSaving} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSaving ? "Saving..." : "Save Appearance Settings"}
              </Button>
              {savedTab === "appearance" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}

        {/* Notifications Tab */}
        {activeTab === "notifications" && (
          <form onSubmit={e => { e.preventDefault(); handleSave("notifications"); }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Notification Channels
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-[var(--text-muted)]">Receive notifications via email</p>
                  </div>
                  <Switch id="emailNotifications" name="emailNotifications" checked={settings.emailNotifications} onCheckedChange={checked => setSettings(prev => ({ ...prev, emailNotifications: checked }))} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Push Notifications</p>
                    <p className="text-sm text-[var(--text-muted)]">Receive browser push notifications</p>
                  </div>
                  <Switch id="pushNotifications" name="pushNotifications" checked={settings.pushNotifications} onCheckedChange={checked => setSettings(prev => ({ ...prev, pushNotifications: checked }))} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Desktop Notifications</p>
                    <p className="text-sm text-[var(--text-muted)]">Show desktop notifications when browser is open</p>
                  </div>
                  <Switch id="desktopNotifications" name="desktopNotifications" checked={settings.desktopNotifications} onCheckedChange={checked => setSettings(prev => ({ ...prev, desktopNotifications: checked }))} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Notification Sounds</p>
                    <p className="text-sm text-[var(--text-muted)]">Play sound for new notifications</p>
                  </div>
                  <Switch id="soundEnabled" name="soundEnabled" checked={settings.soundEnabled} onCheckedChange={checked => setSettings(prev => ({ ...prev, soundEnabled: checked }))} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Quiet Hours
                </CardTitle>
                <CardDescription>Suppress non-urgent notifications during specified hours</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="quietHoursStart">Start Time</Label>
                    <Input id="quietHoursStart" name="quietHoursStart" type="time" value={settings.quietHoursStart} onChange={handleChange} />
                  </div>
                  <div>
                    <Label htmlFor="quietHoursEnd">End Time</Label>
                    <Input id="quietHoursEnd" name="quietHoursEnd" type="time" value={settings.quietHoursEnd} onChange={handleChange} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={isSaving} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSaving ? "Saving..." : "Save Notification Settings"}
              </Button>
              {savedTab === "notifications" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}

        {/* Data & Privacy Tab */}
        {activeTab === "data" && (
          <form onSubmit={e => { e.preventDefault(); handleSave("data"); }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Data Retention
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="dataRetention">Data Retention Period (days)</Label>
                    <Select value={settings.dataRetention} onValueChange={v => setSettings(prev => ({ ...prev, dataRetention: v }))}>
                      <SelectTrigger id="dataRetention">
                        <SelectValue placeholder="Select period" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="90">90 days</SelectItem>
                        <SelectItem value="180">180 days</SelectItem>
                        <SelectItem value="365">1 year</SelectItem>
                        <SelectItem value="730">2 years</SelectItem>
                        <SelectItem value="0">Forever (no auto-delete)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Auto Export</p>
                      <p className="text-sm text-[var(--text-muted)]">Automatically export data periodically</p>
                    </div>
                    <Switch id="autoExport" name="autoExport" checked={settings.autoExport} onCheckedChange={checked => setSettings(prev => ({ ...prev, autoExport: checked }))} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="exportFormat">Export Format</Label>
                  <Select value={settings.exportFormat} onValueChange={v => setSettings(prev => ({ ...prev, exportFormat: v }))}>
                    <SelectTrigger id="exportFormat">
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="json">JSON</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Data Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[var(--bgsunk)] rounded-lg">
                  <div>
                    <p className="font-medium">Export My Data</p>
                    <p className="text-sm text-[var(--text-muted)]">Download all your account data</p>
                  </div>
                  <Button variant="outline" size="sm">Export</Button>
                </div>
                <div className="flex items-center justify-between p-3 bg-[var(--bgsunk)] rounded-lg">
                  <div>
                    <p className="font-medium">Request Data Deletion</p>
                    <p className="text-sm text-[var(--text-muted)]">Submit a request to delete your data</p>
                  </div>
                  <Button variant="outline" size="sm" className="text-[var(--blocked)] border-[var(--blocked)]">Request Deletion</Button>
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
                <p className="text-sm text-[var(--text-secondary)]">These actions are irreversible. Please proceed with caution.</p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">Delete All My Data</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete all your data?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all your tournament data, registrations, matches, results, and personal information. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction>Delete All Data</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={isSaving} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSaving ? "Saving..." : "Save Data Settings"}
              </Button>
              {savedTab === "data" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}

        {/* Integrations Tab */}
        {activeTab === "integrations" && (
          <form onSubmit={e => { e.preventDefault(); handleSave("integrations"); }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Calendar Sync
                </CardTitle>
                <CardDescription>Sync tournament matches and events with your calendar</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Calendar Sync</p>
                    <p className="text-sm text-[var(--text-muted)]">Automatically add matches to your calendar</p>
                  </div>
                  <Switch id="calendarSync" name="calendarSync" checked={settings.calendarSync} onCheckedChange={checked => setSettings(prev => ({ ...prev, calendarSync: checked }))} />
                </div>
                <Separator />
                {settings.calendarSync && (
                  <div>
                    <Label htmlFor="calendarProvider">Calendar Provider</Label>
                    <Select value={settings.calendarProvider} onValueChange={v => setSettings(prev => ({ ...prev, calendarProvider: v }))}>
                      <SelectTrigger id="calendarProvider">
                        <SelectValue placeholder="Select provider" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="google">Google Calendar</SelectItem>
                        <SelectItem value="outlook">Microsoft Outlook</SelectItem>
                        <SelectItem value="apple">Apple Calendar</SelectItem>
                        <SelectItem value="ical">iCal/ICS Feed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  Slack Integration
                </CardTitle>
                <CardDescription>Receive notifications in Slack channels</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Slack Notifications</p>
                    <p className="text-sm text-[var(--text-muted)]">Send tournament updates to Slack</p>
                  </div>
                  <Switch id="slackIntegration" name="slackIntegration" checked={settings.slackIntegration} onCheckedChange={checked => setSettings(prev => ({ ...prev, slackIntegration: checked }))} />
                </div>
                <Separator />
                {settings.slackIntegration && (
                  <div>
                    <Label htmlFor="webhookUrl">Webhook URL</Label>
                    <Input id="webhookUrl" name="webhookUrl" type="url" value={settings.webhookUrl} onChange={handleChange} placeholder="https://hooks.slack.com/services/..." />
                    <p className="text-xs text-[var(--text-muted)] mt-1">Incoming webhook URL from your Slack app</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                  API Access
                </CardTitle>
                <CardDescription>Manage API tokens for third-party integrations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-[var(--bgsunk)] rounded-lg">
                  <div>
                    <p className="font-medium">Tournament API Token</p>
                    <p className="text-sm text-[var(--text-muted)]">Access tournament data programmatically</p>
                  </div>
                  <Button variant="outline" size="sm">Generate Token</Button>
                </div>
                <p className="text-xs text-[var(--text-muted)]">API tokens provide read-only access to your tournament data. Keep them secure.</p>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button type="submit" disabled={isSaving} size="lg">
                <Save className="w-4 h-4 mr-2" aria-hidden="true" />
                {isSaving ? "Saving..." : "Save Integration Settings"}
              </Button>
              {savedTab === "integrations" && <CheckCircle className="w-5 h-5 text-[var(--ready)] mt-1.5" aria-label="Saved" />}
            </div>
          </form>
        )}
      </div>
    </div>
  )
}