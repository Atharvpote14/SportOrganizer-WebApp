"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  BarChart3,
  Search,
  Filter,
  Trophy,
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

const sampleResults = [
  {
    id: "1",
    match: "Riverside FC vs Lakeview United",
    tournament: "Inter-College Football Championship",
    date: "2025-03-15T15:00:00",
    homeScore: 3,
    awayScore: 1,
    status: "published",
    round: "Quarterfinals",
  },
  {
    id: "2",
    match: "City Eagles vs Valley Vipers",
    tournament: "Basketball League 2025",
    date: "2025-03-16T13:00:00",
    homeScore: 87,
    awayScore: 82,
    status: "published",
    round: "Week 3",
  },
  {
    id: "3",
    match: "Mountain Rangers vs Coastal FC",
    tournament: "Inter-College Football Championship",
    date: "2025-03-15T17:30:00",
    homeScore: 2,
    awayScore: 2,
    status: "draft",
    round: "Quarterfinals",
  },
  {
    id: "4",
    match: "Summit Strikers vs Peak Panthers",
    tournament: "Cricket Premier Cup",
    date: "2025-03-16T10:00:00",
    homeScore: 245,
    awayScore: 238,
    status: "published",
    round: "Group A",
  },
]

const statusConfig = {
  published: { label: "Published", color: "ready" as const },
  draft: { label: "Draft", color: "warn" as const },
  pending: { label: "Pending Review", color: "info" as const },
}

export default function ResultsPage() {
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")

  const canManage = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(userRole)

  if (!canManage) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Results"
          description="Manage match results and scores"
        />
        <Card className="text-center py-12">
          <CardContent>
            <BarChart3 className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">Access Restricted</h3>
            <p className="text-[var(--text-muted)] mb-4">This page requires ORGANIZER role or higher.</p>
            <p className="text-sm text-[var(--text-muted)]">Your current role: {userRole}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const filteredResults = sampleResults.filter((r) => {
    const matchesSearch = r.match.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.tournament.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || r.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Results"
        description="Manage and publish match results"
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/results/import">
                <Upload className="w-4 h-4 mr-2" aria-hidden="true" />
                Import
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/results/export">
                <Download className="w-4 h-4 mr-2" aria-hidden="true" />
                Export
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/results/new">
                <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                Add Result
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
                placeholder="Search results..."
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
                <option value="draft">Draft</option>
                <option value="pending">Pending Review</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bgsunk)]">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Match</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Tournament</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Round</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Score</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredResults.map((result, index) => {
                  const status = statusConfig[result.status as keyof typeof statusConfig] || { label: result.status, color: "text-muted" as const }
                  return (
                    <tr key={result.id} className="hover:bg-[var(--bgsunk)] animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[var(--text-primary)]">{result.match}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-[var(--text-secondary)] truncate max-w-xs">{result.tournament}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-[var(--text-secondary)]">{formatDate(result.date)}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-[var(--text-secondary)]">{result.round}</span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="font-mono font-semibold text-lg text-[var(--text-primary)]">
                          {result.homeScore} - {result.awayScore}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <StatusChip status={status.color} label={status.label} size="sm" />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/matches/${result.id}/result`}>
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/dashboard/results/${result.id}/edit`}>
                              <Edit className="w-4 h-4" aria-hidden="true" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="sm" className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]">
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {filteredResults.length === 0 && (
            <div className="text-center py-12">
              <BarChart3 className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
              <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">No results found</h3>
              <p className="text-[var(--text-muted)] mb-4">Try adjusting your search or filters</p>
              <Button asChild>
                <Link href="/dashboard/results/new">
                  <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                  Add your first result
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}