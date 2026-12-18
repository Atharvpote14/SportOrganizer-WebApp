"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  Trophy,
  Search,
  Filter,
  ArrowUp,
  ArrowDown,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Plus,
  Upload,
  Download,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusChip } from "@/components/ui/status-chip"
import { PageHeader } from "@/components/layout/page-header"
import { cn } from "@/lib/utils"

const sampleStandings = [
  {
    id: "1",
    tournament: "Inter-College Football Championship",
    team: "Riverside FC",
    played: 5,
    won: 4,
    drawn: 1,
    lost: 0,
    gf: 12,
    ga: 3,
    gd: 9,
    points: 13,
    position: 1,
    status: "published",
  },
  {
    id: "2",
    tournament: "Inter-College Football Championship",
    team: "Lakeview United",
    played: 5,
    won: 3,
    drawn: 1,
    lost: 1,
    gf: 10,
    ga: 5,
    gd: 5,
    points: 10,
    position: 2,
    status: "published",
  },
  {
    id: "3",
    tournament: "Inter-College Football Championship",
    team: "Mountain Rangers",
    played: 5,
    won: 2,
    drawn: 2,
    lost: 1,
    gf: 8,
    ga: 7,
    gd: 1,
    points: 8,
    position: 3,
    status: "published",
  },
  {
    id: "4",
    tournament: "Inter-College Football Championship",
    team: "Coastal FC",
    played: 5,
    won: 1,
    drawn: 1,
    lost: 3,
    gf: 5,
    ga: 10,
    gd: -5,
    points: 4,
    position: 4,
    status: "published",
  },
  {
    id: "5",
    tournament: "Basketball League 2025",
    team: "City Eagles",
    played: 4,
    won: 4,
    drawn: 0,
    lost: 0,
    gf: 340,
    ga: 290,
    gd: 50,
    points: 8,
    position: 1,
    status: "published",
  },
  {
    id: "6",
    tournament: "Basketball League 2025",
    team: "Valley Vipers",
    played: 4,
    won: 3,
    drawn: 0,
    lost: 1,
    gf: 325,
    ga: 310,
    gd: 15,
    points: 6,
    position: 2,
    status: "published",
  },
]

const tournaments = [
  { id: "1", name: "Inter-College Football Championship" },
  { id: "2", name: "Basketball League 2025" },
  { id: "3", name: "Cricket Premier Cup" },
]

export default function StandingsPage() {
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [searchQuery, setSearchQuery] = React.useState("")
  const [tournamentFilter, setTournamentFilter] = React.useState("all")

  const canManage = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(userRole)

  if (!canManage) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Standings"
          description="View tournament standings and rankings"
        />
        <Card className="text-center py-12">
          <CardContent>
            <Trophy className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">Access Restricted</h3>
            <p className="text-[var(--text-muted)] mb-4">This page requires ORGANIZER role or higher.</p>
            <p className="text-sm text-[var(--text-muted)]">Your current role: {userRole}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const filteredStandings = sampleStandings.filter((s) => {
    const matchesSearch = s.team.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tournament.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTournament = tournamentFilter === "all" || s.tournament === tournamentFilter
    return matchesSearch && matchesTournament
  })

  // Sort by tournament, then by position
  const sortedStandings = [...filteredStandings].sort((a, b) => {
    if (a.tournament !== b.tournament) return a.tournament.localeCompare(b.tournament)
    return a.position - b.position
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Standings"
        description="Manage tournament standings and rankings"
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/standings/import">
                <Upload className="w-4 h-4 mr-2" aria-hidden="true" />
                Import
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/standings/export">
                <Download className="w-4 h-4 mr-2" aria-hidden="true" />
                Export
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/standings/new">
                <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                Add Standing
              </Link>
            </Button>
          </div>
        }
      />

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4 pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              <Input
                placeholder="Search teams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              <select
                value={tournamentFilter}
                onChange={(e) => setTournamentFilter(e.target.value)}
                className="bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"
              >
                <option value="all">All Tournaments</option>
                {tournaments.map((t) => (
                  <option key={t.id} value={t.name}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Standings by Tournament */}
      {(() => {
        const grouped = sortedStandings.reduce((acc, standing) => {
          if (!acc[standing.tournament]) acc[standing.tournament] = []
          acc[standing.tournament].push(standing)
          return acc
        }, {} as Record<string, typeof sampleStandings>)

        return Object.entries(grouped).map(([tournamentName, standings]) => (
          <Card key={tournamentName}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                {tournamentName}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--bgsunk)]">
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-12">Pos</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Team</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-12">P</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-12">W</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-12">D</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-12">L</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-12">GF</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-12">GA</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-12">GD</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-16">Pts</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] w-16">Status</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {standings.map((standing, index) => (
                      <tr key={standing.id} className={cn("hover:bg-[var(--bgsunk)] animate-fade-in", standing.position === 1 && "bg-[var(--ready-10)]/30")} style={{ animationDelay: `${index * 50}ms` }}>
                        <td className="px-4 py-3 text-center">
                          <span className={cn("font-heading font-bold text-lg", standing.position === 1 ? "text-[var(--ready)]" : standing.position === 2 ? "text-[var(--warn)]" : standing.position === 3 ? "text-[var(--accent)]" : "text-[var(--text-primary)]")}>
                            {standing.position}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className={cn("font-medium", standing.position === 1 ? "text-[var(--ready)]" : "text-[var(--text-primary)]")}>{standing.team}</p>
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-[var(--text-secondary)]">{standing.played}</td>
                        <td className="px-4 py-3 text-center text-sm text-[var(--ready)]">{standing.won}</td>
                        <td className="px-4 py-3 text-center text-sm text-[var(--accent)]">{standing.drawn}</td>
                        <td className="px-4 py-3 text-center text-sm text-[var(--blocked)]">{standing.lost}</td>
                        <td className="px-4 py-3 text-center text-sm text-[var(--text-secondary)]">{standing.gf}</td>
                        <td className="px-4 py-3 text-center text-sm text-[var(--text-secondary)]">{standing.ga}</td>
                        <td className="px-4 py-3 text-center text-sm font-medium" style={{ color: standing.gd >= 0 ? "var(--ready)" : "var(--blocked)" }}>
                          {standing.gd > 0 ? "+" : ""}{standing.gd}
                        </td>
                        <td className="px-4 py-3 text-center font-heading font-bold text-lg text-[var(--text-primary)]">{standing.points}</td>
                        <td className="px-4 py-3 text-center">
                          <StatusChip status="ready" label="Published" size="sm" />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/dashboard/standings/${standing.id}/edit`}>
                                <Edit className="w-4 h-4" aria-hidden="true" />
                              </Link>
                            </Button>
                            <Button variant="ghost" size="sm" className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]">
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ))
      })()}

      {filteredStandings.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Trophy className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">No standings found</h3>
            <p className="text-[var(--text-muted)] mb-4">Try adjusting your search or filters</p>
            <Button asChild>
              <Link href="/dashboard/standings/new">
                <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                Add your first standing
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}