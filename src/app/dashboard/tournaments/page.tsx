"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  Trophy,
  Plus,
  Search,
  Filter,
  Calendar,
  Users,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusChip } from "@/components/ui/status-chip"
import { PageHeader } from "@/components/layout/page-header"
import { cn } from "@/lib/utils"

const sampleTournaments = [
  {
    id: "1",
    name: "Inter-College Football Championship",
    sport: "Football",
    status: "published",
    startDate: "2025-03-15",
    endDate: "2025-03-20",
    location: "Main Stadium",
    maxTeams: 16,
    registeredTeams: 12,
    format: "Knockout",
  },
  {
    id: "2",
    name: "Basketball League 2025",
    sport: "Basketball",
    status: "registration_open",
    startDate: "2025-04-01",
    endDate: "2025-04-10",
    location: "Sports Complex",
    maxTeams: 10,
    registeredTeams: 8,
    format: "Round Robin",
  },
  {
    id: "3",
    name: "Cricket Premier Cup",
    sport: "Cricket",
    status: "registration_closed",
    startDate: "2025-04-15",
    endDate: "2025-04-25",
    location: "Cricket Ground",
    maxTeams: 16,
    registeredTeams: 16,
    format: "Group Stage + Knockout",
  },
  {
    id: "4",
    name: "Volleyball Championship",
    sport: "Volleyball",
    status: "draft",
    startDate: "2025-05-01",
    endDate: "2025-05-05",
    location: "Indoor Arena",
    maxTeams: 12,
    registeredTeams: 0,
    format: "Round Robin",
  },
]

const statusConfig = {
  published: { label: "Published", color: "ready" as const },
  registration_open: { label: "Registration Open", color: "info" as const },
  registration_closed: { label: "Registration Closed", color: "warn" as const },
  draft: { label: "Draft", color: "blocked" as const },
  completed: { label: "Completed", color: "text-muted" as const },
}

export default function TournamentsPage() {
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")

  const filteredTournaments = sampleTournaments.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.sport.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || t.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const canManage = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(userRole)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tournaments"
        description="Manage and browse all tournaments"
        action={
          canManage && (
            <Button asChild>
              <Link href="/dashboard/tournaments/new">
                <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                Create Tournament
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
                placeholder="Search tournaments..."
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
                <option value="published">Published</option>
                <option value="registration_open">Registration Open</option>
                <option value="registration_closed">Registration Closed</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tournaments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTournaments.map((tournament, index) => {
          const status = statusConfig[tournament.status as keyof typeof statusConfig] || { label: tournament.status, color: "text-muted" as const }
          return (
            <Card key={tournament.id} className="card-hover animate-fade-in overflow-hidden" style={{ animationDelay: `${index * 80}ms` }}>
              <div className="h-40 relative bg-gradient-to-br from-[var(--rail)] to-[var(--bgsunk)]">
                <div className="absolute top-4 right-4">
                  <StatusChip status={status.color} label={status.label} size="sm" />
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-heading text-xl font-bold text-white truncate">{tournament.name}</p>
                  <p className="text-sm text-white/80 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    {new Date(tournament.startDate).toLocaleDateString()} - {new Date(tournament.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4" aria-hidden="true" />
                    <span>{tournament.sport}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" aria-hidden="true" />
                    <span>{tournament.registeredTeams}/{tournament.maxTeams} teams</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>{tournament.format}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                  <p className="caption text-[var(--text-muted)]">Venue: {tournament.location}</p>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/tournaments/${tournament.id}`}>
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </Button>
                    {canManage && (
                      <>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/dashboard/tournaments/${tournament.id}/edit`}>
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
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredTournaments.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Trophy className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">No tournaments found</h3>
            <p className="text-[var(--text-muted)] mb-4">Try adjusting your search or filters</p>
            {canManage && (
              <Button asChild>
                <Link href="/dashboard/tournaments/new">
                  <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                  Create your first tournament
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}