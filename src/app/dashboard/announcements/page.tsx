"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  Megaphone,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Eye,
  Bell,
  Calendar,
  User,
  MoreVertical,
  Pin,
  PinOff,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusChip } from "@/components/ui/status-chip"
import { PageHeader } from "@/components/layout/page-header"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const sampleAnnouncements = [
  {
    id: "1",
    title: "Inter-College Football Championship Registrations Open",
    content: "We are excited to announce that registrations for the Inter-College Football Championship 2025 are now open! Teams can register through the dashboard. Deadline: March 20, 2025.",
    author: "Admin User",
    authorEmail: "admin@tevra.com",
    tournament: "Inter-College Football Championship",
    publishedAt: "2025-03-10T10:00:00",
    expiresAt: "2025-03-20T23:59:00",
    isPinned: true,
    status: "published",
    priority: "high",
  },
  {
    id: "2",
    title: "Schedule Update: Basketball League Week 3",
    content: "Please note that the City Eagles vs Valley Vipers match has been rescheduled to March 16th at 1:00 PM due to venue availability. All other matches remain unchanged.",
    author: "Tournament Organizer",
    authorEmail: "organizer@tevra.com",
    tournament: "Basketball League 2025",
    publishedAt: "2025-03-12T14:30:00",
    expiresAt: "2025-03-16T13:00:00",
    isPinned: false,
    status: "published",
    priority: "medium",
  },
  {
    id: "3",
    title: "New Safety Guidelines for All Tournaments",
    content: "Updated safety protocols have been implemented for all tournaments. Please review the new guidelines in the tournament resources section. Mandatory for all participants.",
    author: "Safety Committee",
    authorEmail: "safety@tevra.com",
    tournament: "All Tournaments",
    publishedAt: "2025-03-08T09:00:00",
    expiresAt: "2025-12-31T23:59:00",
    isPinned: true,
    status: "published",
    priority: "high",
  },
  {
    id: "4",
    title: "Cricket Premier Cup - Team Registration Deadline Extended",
    content: "The registration deadline for Cricket Premier Cup has been extended to March 25th. Teams that have not yet completed their roster should do so immediately.",
    author: "Cricket Coordinator",
    authorEmail: "cricket@tevra.com",
    tournament: "Cricket Premier Cup",
    publishedAt: "2025-03-11T16:45:00",
    expiresAt: "2025-03-25T23:59:00",
    isPinned: false,
    status: "published",
    priority: "medium",
  },
  {
    id: "5",
    title: "Draft: Volleyball Championship Format Changes",
    content: "Proposed format changes for the upcoming Volleyball Championship. Under review by the organizing committee. Not yet published.",
    author: "Volleyball Coordinator",
    authorEmail: "volleyball@tevra.com",
    tournament: "Volleyball Championship",
    publishedAt: "2025-03-13T11:00:00",
    expiresAt: null,
    isPinned: false,
    status: "draft",
    priority: "low",
  },
]

const priorityConfig = {
  high: { label: "High", color: "blocked" as const, icon: AlertTriangle },
  medium: { label: "Medium", color: "warn" as const, icon: AlertCircle },
  low: { label: "Low", color: "info" as const, icon: Info },
}

const statusConfig = {
  published: { label: "Published", color: "ready" as const },
  draft: { label: "Draft", color: "warn" as const },
  archived: { label: "Archived", color: "text-muted" as const },
}

import { AlertTriangle, AlertCircle, Info } from "lucide-react"

export default function AnnouncementsPage() {
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [priorityFilter, setPriorityFilter] = React.useState("all")

  const canManage = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(userRole)

  const filteredAnnouncements = sampleAnnouncements.filter((a) => {
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.tournament.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || a.status === statusFilter
    const matchesPriority = priorityFilter === "all" || a.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
  }

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false
    return new Date(expiresAt) < new Date()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements"
        description="Manage tournament announcements and notifications"
        action={
          canManage && (
            <Button asChild>
              <Link href="/dashboard/announcements/new">
                <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                Create Announcement
              </Link>
            </Button>
          )
        }
      />

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4 pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              <Input
                placeholder="Search announcements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.map((announcement, index) => {
          const status = statusConfig[announcement.status as keyof typeof statusConfig] || { label: announcement.status, color: "text-muted" as const }
          const priority = priorityConfig[announcement.priority as keyof typeof priorityConfig] || { label: announcement.priority, color: "text-muted" as const, icon: Info }
          const PriorityIcon = priority.icon
          const expired = isExpired(announcement.expiresAt)

          return (
            <Card key={announcement.id} className={cn("animate-fade-in", announcement.isPinned && "ring-2 ring-[var(--ready)]/30")} style={{ animationDelay: `${index * 50}ms` }}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[var(--ready-10)] flex items-center justify-center">
                    <Megaphone className="w-6 h-6 text-[var(--ready)]" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)]">{announcement.title}</h3>
                          {announcement.isPinned && (
                            <Pin className="w-4 h-4 text-[var(--ready)]" aria-hidden="true" />
                          )}
                          <StatusChip status={status.color} label={status.label} size="sm" />
                          <StatusChip status={priority.color} label={priority.label} size="sm" icon={<PriorityIcon className="w-3 h-3" aria-hidden="true" />} />
                          {expired && <span className="text-xs text-[var(--text-muted)] bg-[var(--bgsunk)] px-2 py-0.5 rounded">Expired</span>}
                        </div>
                        <p className="text-[var(--text-secondary)] line-clamp-3">{announcement.content}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {canManage && (
                          <>
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/dashboard/announcements/${announcement.id}/edit`}>
                                <Edit className="w-4 h-4" aria-hidden="true" />
                              </Link>
                            </Button>
                            <Button variant="ghost" size="sm" className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]">
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-muted)]">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                        {announcement.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        Published: {formatDate(announcement.publishedAt)}
                      </span>
                      {announcement.expiresAt && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          Expires: {formatDate(announcement.expiresAt)}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                        {announcement.tournament}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredAnnouncements.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Megaphone className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">No announcements found</h3>
            <p className="text-[var(--text-muted)] mb-4">Try adjusting your search or filters</p>
            {canManage && (
              <Button asChild>
                <Link href="/dashboard/announcements/new">
                  <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                  Create your first announcement
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}