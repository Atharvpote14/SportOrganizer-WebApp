"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { Filter, Bell, X, Check, ChevronDown, ChevronUp, AlertTriangle, Calendar, Trophy, Megaphone, Mail, MessageSquare, RefreshCw, Trash2, Eye, MoreVertical } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip } from "@/components/ui/status-chip"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"

const mockNotifications = [
  {
    id: "1",
    type: "match",
    title: "Match Scheduled: Football Semi-Final",
    message: "Your match against Team Warriors has been scheduled for Dec 15, 2025 at 3:00 PM at Main Stadium.",
    time: "2025-12-10T10:30:00Z",
    read: false,
    priority: "high",
    tournamentId: "1",
    tournamentName: "Inter-College Football Championship 2025",
    actionUrl: "/dashboard/matches/1",
    actionLabel: "View Match",
  },
  {
    id: "2",
    type: "result",
    title: "Result Published: Basketball Quarter-Final",
    message: "The result for your quarter-final match has been published. Your team won 78-65!",
    time: "2025-12-09T18:45:00Z",
    read: false,
    priority: "normal",
    tournamentId: "2",
    tournamentName: "Basketball League 2025",
    actionUrl: "/dashboard/results/1",
    actionLabel: "View Result",
  },
  {
    id: "3",
    type: "announcement",
    title: "Schedule Change: Cricket Premier Cup",
    message: "Due to weather conditions, all matches scheduled for Dec 12 have been postponed to Dec 14.",
    time: "2025-12-09T14:20:00Z",
    read: true,
    priority: "urgent",
    tournamentId: "3",
    tournamentName: "Cricket Premier Cup",
    actionUrl: "/dashboard/announcements/1",
    actionLabel: "Read Announcement",
  },
  {
    id: "4",
    type: "registration",
    title: "Registration Confirmed: Volleyball Championship",
    message: "Your registration for the Volleyball Championship 2025 has been confirmed. Team assignment will be announced soon.",
    time: "2025-12-08T09:15:00Z",
    read: true,
    priority: "normal",
    tournamentId: "4",
    tournamentName: "Volleyball Championship",
    actionUrl: "/dashboard/registrations/1",
    actionLabel: "View Registration",
  },
  {
    id: "5",
    type: "announcement",
    title: "New Tournament Announced: Tennis Open",
    message: "TEVRA is excited to announce the Inter-College Tennis Open 2026. Registrations open Jan 1, 2026.",
    time: "2025-12-07T11:00:00Z",
    read: true,
    priority: "low",
    tournamentId: null,
    tournamentName: null,
    actionUrl: "/dashboard/tournaments/new",
    actionLabel: "Register Interest",
  },
  {
    id: "6",
    type: "match",
    title: "Match Reminder: Football Final Tomorrow",
    message: "Don't forget! The Football Championship Final is tomorrow at 4:00 PM at Main Stadium.",
    time: "2025-12-14T08:00:00Z",
    read: false,
    priority: "high",
    tournamentId: "1",
    tournamentName: "Inter-College Football Championship 2025",
    actionUrl: "/dashboard/matches/2",
    actionLabel: "View Match",
  },
  {
    id: "7",
    type: "result",
    title: "Standing Updated: Cricket Premier Cup",
    message: "Your team's standing has been updated. You are now in 2nd place with 12 points.",
    time: "2025-12-06T16:30:00Z",
    read: true,
    priority: "normal",
    tournamentId: "3",
    tournamentName: "Cricket Premier Cup",
    actionUrl: "/dashboard/standings/1",
    actionLabel: "View Standings",
  },
  {
    id: "8",
    type: "announcement",
    title: "Maintenance Notice: Platform Downtime",
    message: "Scheduled maintenance on Dec 20, 2025 from 2:00 AM to 4:00 AM UTC. Platform will be unavailable.",
    time: "2025-12-05T12:00:00Z",
    read: true,
    priority: "high",
    tournamentId: null,
    tournamentName: null,
    actionUrl: null,
    actionLabel: null,
  },
  {
    id: "9",
    type: "registration",
    title: "Waitlist Update: Basketball League",
    message: "A spot has opened up! You have been moved from waitlist to confirmed for Basketball League 2025.",
    time: "2025-12-04T15:45:00Z",
    read: false,
    priority: "normal",
    tournamentId: "2",
    tournamentName: "Basketball League 2025",
    actionUrl: "/dashboard/registrations/2",
    actionLabel: "View Registration",
  },
  {
    id: "10",
    type: "match",
    title: "Match Rescheduled: Volleyball Group Stage",
    message: "Your group stage match vs Team Spikers has been moved from Dec 11 to Dec 13 at 2:00 PM.",
    time: "2025-12-03T10:00:00Z",
    read: true,
    priority: "high",
    tournamentId: "4",
    tournamentName: "Volleyball Championship",
    actionUrl: "/dashboard/matches/3",
    actionLabel: "View Match",
  },
]

const typeOptions = [
  { value: "all", label: "All Types" },
  { value: "match", label: "Matches" },
  { value: "result", label: "Results" },
  { value: "announcement", label: "Announcements" },
  { value: "registration", label: "Registrations" },
]

const priorityOptions = [
  { value: "all", label: "All Priorities" },
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
]

const statusOptions = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
]

const typeIcons: Record<string, React.ElementType> = {
  match: Calendar,
  result: Trophy,
  announcement: Megaphone,
  registration: MessageSquare,
}

const typeColors: Record<string, string> = {
  match: "bg-[var(--accent-10)] text-[var(--accent)]",
  result: "bg-[var(--ready-10)] text-[var(--ready)]",
  announcement: "bg-[var(--info-10)] text-[var(--info)]",
  registration: "bg-[var(--warn-10)] text-[var(--warn)]",
}

export default function NotificationsPage() {
  const { data: session } = useSession()
  const [filterType, setFilterType] = React.useState("all")
  const [filterPriority, setFilterPriority] = React.useState("all")
  const [filterStatus, setFilterStatus] = React.useState("all")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [showFilters, setShowFilters] = React.useState(false)
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  const [notifications, setNotifications] = React.useState(mockNotifications)

  const filteredNotifications = notifications.filter(n => {
    const matchesType = filterType === "all" || n.type === filterType
    const matchesPriority = filterPriority === "all" || n.priority === filterPriority
    const matchesStatus = filterStatus === "all" || (filterStatus === "unread" ? !n.read : n.read)
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.tournamentName?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesType && matchesPriority && matchesStatus && matchesSearch
  })

  const unreadCount = notifications.filter(n => !n.read).length

  const handleToggleRead = (id: string, read: boolean) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read } : n))
  }

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    toast({ title: "All notifications marked as read" })
  }

  const handleMarkSelectedRead = () => {
    setNotifications(prev => prev.map(n => selectedIds.includes(n.id) ? { ...n, read: true } : n))
    setSelectedIds([])
    toast({ title: `${selectedIds.length} notifications marked as read` })
  }

  const handleDeleteSelected = () => {
    setNotifications(prev => prev.filter(n => !selectedIds.includes(n.id)))
    setSelectedIds([])
    toast({ title: "Selected notifications deleted" })
  }

  const handleDeleteAll = () => {
    setNotifications([])
    toast({ title: "All notifications cleared" })
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredNotifications.map(n => n.id))
    } else {
      setSelectedIds([])
    }
  }

  const handleSelect = (id: string, checked: boolean) => {
    setSelectedIds(prev => checked ? [...prev, id] : prev.filter(i => i !== id))
  }

  const TypeIcon = typeIcons[filterType] || Bell

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Notifications"
        description="Stay updated with tournament activities, matches, and announcements"
        action={
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
                <Check className="w-4 h-4 mr-2" aria-hidden="true" />
                Mark All Read
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="w-4 h-4 mr-2" aria-hidden="true" />
              Filters
            </Button>
          </div>
        }
      />

      {/* Unread Count Badge */}
      {unreadCount > 0 && (
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="gap-1">
            <Bell className="w-3 h-3" aria-hidden="true" />
            {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
          </Badge>
          <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
            Mark all as read
          </Button>
        </div>
      )}

      {/* Filters */}
      {showFilters && (
        <Card className="animate-fade-in">
          <CardContent className="pt-4 pb-6">
            <div className="flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <Label htmlFor="search" className="sr-only">Search notifications</Label>
                <Input
                  id="search"
                  placeholder="Search notifications..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="min-w-[180px]">
                <Label htmlFor="filterType">Type</Label>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger id="filterType">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    {typeOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[180px]">
                <Label htmlFor="filterPriority">Priority</Label>
                <Select value={filterPriority} onValueChange={setFilterPriority}>
                  <SelectTrigger id="filterPriority">
                    <SelectValue placeholder="All Priorities" />
                  </SelectTrigger>
                  <SelectContent>
                    {priorityOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[180px]">
                <Label htmlFor="filterStatus">Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger id="filterStatus">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" size="sm" onClick={() => {
                setFilterType("all")
                setFilterPriority("all")
                setFilterStatus("all")
                setSearchQuery("")
              }}>
                <RefreshCw className="w-4 h-4 mr-2" aria-hidden="true" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notifications List */}
      <Card>
        <CardHeader className="pb-0">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
              Notifications ({filteredNotifications.length})
            </CardTitle>
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-[var(--text-muted)]">
                  {selectedIds.length} selected
                </span>
                <Button variant="outline" size="sm" onClick={handleMarkSelectedRead}>
                  <Check className="w-4 h-4 mr-2" aria-hidden="true" />
                  Mark Read
                </Button>
                <Button variant="outline" size="sm" className="text-[var(--blocked)] border-[var(--blocked)]" onClick={handleDeleteSelected}>
                  <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                  Delete
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
                  <X className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" aria-hidden="true" />
              <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">No notifications found</h3>
              <p className="text-[var(--text-muted)]">
                {searchQuery || filterType !== "all" || filterPriority !== "all" || filterStatus !== "all"
                  ? "Try adjusting your filters or search query."
                  : "You're all caught up! New notifications will appear here."}
              </p>
            </div>
          ) : (
            <div className="space-y-0">
              {filteredNotifications.map((notification, index) => {
                const TypeIcon = typeIcons[notification.type]
                const priorityColor = notification.priority === "urgent" || notification.priority === "high"
                  ? "border-l-[var(--blocked)]"
                  : notification.priority === "normal"
                    ? "border-l-[var(--warn)]"
                    : "border-l-[var(--info)]"

                return (
                  <div
                    key={notification.id}
                    className={cn(
                      "relative border-l-4 transition-colors hover:bg-[var(--bgsunk)]/50",
                      priorityColor,
                      !notification.read && "bg-[var(--ready-10)]/20"
                    )}
                  >
                    <div className="flex items-start gap-4 p-4">
                      {/* Checkbox for bulk actions */}
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(notification.id)}
                        onChange={e => handleSelect(notification.id, e.target.checked)}
                        className="mt-1 w-4 h-4 rounded border-[var(--border)] text-[var(--ready)] focus:ring-[var(--ready)]"
                        aria-label="Select notification"
                      />

                      {/* Type Icon */}
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", typeColors[notification.type])}>
                        <TypeIcon className="w-5 h-5" aria-hidden="true" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <h4 className={cn("font-medium text-[var(--text-primary)]", !notification.read && "font-semibold")}>
                                {notification.title}
                              </h4>
                              {!notification.read && (
                                <span className="w-2 h-2 rounded-full bg-[var(--ready)]" aria-label="Unread" />
                              )}
                              <Badge variant="secondary" className="text-xs">
                                {typeOptions.find(o => o.value === notification.type)?.label}
                              </Badge>
                              <Badge variant={notification.priority === "urgent" ? "destructive" : notification.priority === "high" ? "default" : "outline"} className="text-xs">
                                {priorityOptions.find(o => o.value === notification.priority)?.label}
                              </Badge>
                            </div>
                            <p className="text-[var(--text-secondary)] text-sm mb-2">{notification.message}</p>
                            <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" aria-hidden="true" />
                                {new Date(notification.time).toLocaleDateString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" aria-hidden="true" />
                                {new Date(notification.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {notification.tournamentName && (
                                <span className="flex items-center gap-1">
                                  <Trophy className="w-3 h-3" aria-hidden="true" />
                                  {notification.tournamentName}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {notification.actionUrl && (
                              <Button variant="ghost" size="sm" asChild>
                                <a href={notification.actionUrl}>
                                  {notification.actionLabel}
                                </a>
                              </Button>
                            )}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreVertical className="w-4 h-4" aria-hidden="true" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="w-48">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                {notification.actionUrl && (
                                  <DropdownMenuItem asChild>
                                    <a href={notification.actionUrl} className="flex items-center gap-2">
                                      <Eye className="w-4 h-4" aria-hidden="true" />
                                      {notification.actionLabel}
                                    </a>
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleToggleRead(notification.id, !notification.read)}
                                  className="flex items-center gap-2"
                                >
                                  {notification.read ? (
                                    <>
                                      <Mail className="w-4 h-4" aria-hidden="true" />
                                      Mark as Unread
                                    </>
                                  ) : (
                                    <>
                                      <Check className="w-4 h-4" aria-hidden="true" />
                                      Mark as Read
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setNotifications(prev => prev.filter(n => n.id !== notification.id))
                                    toast({ title: "Notification deleted" })
                                  }}
                                  className="text-[var(--blocked)] flex items-center gap-2"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    </div>
                    {index < filteredNotifications.length - 1 && <Separator className="ml-16 my-0" />}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Empty State for All Deleted */}
      {notifications.length === 0 && filteredNotifications.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Bell className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" aria-hidden="true" />
            <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">No notifications yet</h3>
            <p className="text-[var(--text-muted)]">All your notifications have been cleared. New ones will appear here as they arrive.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}