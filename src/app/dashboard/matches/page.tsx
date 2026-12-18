"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  Calendar,
  Trophy,
  Flag,
  Clock,
  MapPin,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Plus,
  Filter,
  Search,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusChip } from "@/components/ui/status-chip"
import { PageHeader } from "@/components/layout/page-header"
import { cn } from "@/lib/utils"

const sampleMatches = [
  {
    id: "1",
    tournament: "Inter-College Football Championship",
    homeTeam: "Riverside FC",
    awayTeam: "Lakeview United",
    date: "2025-03-15T15:00:00",
    venue: "Main Stadium",
    status: "scheduled",
    homeScore: null,
    awayScore: null,
    round: "Quarterfinals",
  },
  {
    id: "2",
    tournament: "Inter-College Football Championship",
    homeTeam: "Mountain Rangers",
    awayTeam: "Coastal FC",
    date: "2025-03-15T17:30:00",
    venue: "Main Stadium",
    status: "live",
    homeScore: 2,
    awayScore: 1,
    round: "Quarterfinals",
  },
  {
    id: "3",
    tournament: "Basketball League 2025",
    homeTeam: "City Eagles",
    awayTeam: "Valley Vipers",
    date: "2025-03-16T13:00:00",
    venue: "Sports Complex",
    status: "completed",
    homeScore: 87,
    awayScore: 82,
    round: "Week 3",
  },
  {
    id: "4",
    tournament: "Cricket Premier Cup",
    homeTeam: "Summit Strikers",
    awayTeam: "Peak Panthers",
    date: "2025-03-16T10:00:00",
    venue: "Cricket Ground",
    status: "scheduled",
    homeScore: null,
    awayScore: null,
    round: "Group A",
  },
  {
    id: "5",
    tournament: "Inter-College Football Championship",
    homeTeam: "Valley United",
    awayTeam: "Summit FC",
    date: "2025-03-17T16:00:00",
    venue: "Community Field",
    status: "postponed",
    homeScore: null,
    awayScore: null,
    round: "Semifinals",
  },
]

const statusConfig = {
  scheduled: { label: "Scheduled", color: "info" as const, icon: Calendar },
  live: { label: "Live", color: "ready" as const, icon: Activity },
  completed: { label: "Completed", color: "ready" as const, icon: Flag },
  postponed: { label: "Postponed", color: "warn" as const, icon: Clock },
  cancelled: { label: "Cancelled", color: "blocked" as const, icon: Trash2 },
}

import { Activity } from "lucide-react"

export default function MatchesPage() {
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")

  const filteredMatches = sampleMatches.filter((m) => {
    const matchesSearch = m.tournament.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.homeTeam.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.awayTeam.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || m.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const canManage = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(userRole)

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return {
      date: date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      time: date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Matches"
        description="View and manage all match fixtures"
        action={
          canManage && (
            <Button asChild>
              <Link href="/dashboard/matches/new">
                <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                Schedule Match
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
                placeholder="Search matches..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"
              >
                <option value="all">All Status</option>
                <option value="scheduled">Scheduled</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
                <option value="postponed">Postponed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Matches List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bgsunk)]">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Match</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Tournament</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Date & Time</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Venue</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Score</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredMatches.map((match, index) => {
                  const status = statusConfig[match.status as keyof typeof statusConfig] || { label: match.status, color: "text-muted" as const, icon: Calendar }
                  const formatted = formatDate(match.date)
                  const StatusIcon = status.icon
                  return (
                    <tr key={match.id} className="hover:bg-[var(--bgsunk)] animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">{match.homeTeam} vs {match.awayTeam}</p>
                          <p className="caption text-[var(--text-muted)]">{match.round}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-[var(--text-secondary)] truncate max-w-xs">{match.tournament}</p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <p className="font-mono text-sm text-[var(--text-primary)]">{formatted.date}</p>
                          <p className="caption text-[var(--text-muted)] flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {formatted.time}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-[var(--text-secondary)] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                          {match.venue}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <StatusChip status={status.color} label={status.label} size="sm" icon={<StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />} />
                      </td>
                      <td className="px-4 py-4">
                        {match.homeScore !== null && match.awayScore !== null ? (
                          <span className="font-mono font-semibold text-[var(--text-primary)]">
                            {match.homeScore} - {match.awayScore}
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/matches/${match.id}`}>
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            </Link>
                          </Button>
                          {canManage && (
                            <>
                              <Button variant="ghost" size="sm" asChild>
                                <Link href={`/dashboard/matches/${match.id}/edit`}>
                                  <Edit className="w-4 h-4" aria-hidden="true" />
                                </Link>
                              </Button>
                              <Button variant="ghost" size="sm" className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]">
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {filteredMatches.length === 0 && (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
              <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">No matches found</h3>
              <p className="text-[var(--text-muted)] mb-4">Try adjusting your search or filters</p>
              {canManage && (
                <Button asChild>
                  <Link href="/dashboard/matches/new">
                    <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                    Schedule your first match
                  </Link>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}