"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Activity, Calendar, CalendarClock, Edit, Eye, Filter, Plus, Search, Trash2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusChip } from "@/components/ui/status-chip"
import { PageHeader } from "@/components/layout/page-header"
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
import { ActionLoader } from "@/components/ui/action-loader"
import { deleteDashboardMatch } from "@/app/dashboard/matches/actions"
import {
  MATCH_STATUS_CHIP,
  formatMatchDateTime,
  matchHasScore,
  type MatchScoreCardData,
} from "@/lib/matches"
import { MATCH_STATUS_OPTIONS } from "@/lib/tournaments"

interface MatchesManagerProps {
  matches: MatchScoreCardData[]
  role: string
}

const statusRank: Record<string, number> = {
  LIVE: 0,
  SCHEDULED: 1,
  POSTPONED: 2,
  COMPLETED: 3,
  CANCELLED: 4,
}

export function MatchesManager({ matches, role }: MatchesManagerProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [deletingId, setDeletingId] = React.useState<string | null>(null)

  const canManage = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(role)
  const canDelete = ["ADMIN", "SUPER_ADMIN"].includes(role)

  // Keep live scores fresh while the dashboard is open.
  React.useEffect(() => {
    const interval = window.setInterval(() => router.refresh(), 10000)
    return () => window.clearInterval(interval)
  }, [router])

  const sortedMatches = React.useMemo(() => {
    return [...matches].sort((a, b) => {
      const rank = (statusRank[a.status] ?? 9) - (statusRank[b.status] ?? 9)
      if (rank !== 0) return rank
      if (a.status === "SCHEDULED") return new Date(a.date).getTime() - new Date(b.date).getTime()
      return new Date(b.date).getTime() - new Date(a.date).getTime()
    })
  }, [matches])

  const filteredMatches = sortedMatches.filter((match) => {
    const query = searchQuery.trim().toLowerCase()
    const matchesSearch =
      !query ||
      match.homeTeamName.toLowerCase().includes(query) ||
      match.awayTeamName.toLowerCase().includes(query) ||
      match.tournamentName.toLowerCase().includes(query) ||
      (match.venue ?? "").toLowerCase().includes(query) ||
      (match.round ?? "").toLowerCase().includes(query)
    const matchesStatus = statusFilter === "all" || match.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const deletingMatch = matches.find((match) => match.id === deletingId)
  const liveCount = matches.filter((match) => match.status === "LIVE").length

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      const result = await deleteDashboardMatch(id)
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Match deleted", description: "The match has been removed from the schedule." })
      router.refresh()
    } catch (err) {
      console.error("[matches] Delete failed:", err)
      toast({ title: "Error", description: "Could not delete the match. Please try again.", variant: "destructive" })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <ActionLoader
        show={Boolean(deletingId)}
        message={
          deletingMatch
            ? `Deleting ${deletingMatch.homeTeamName} vs ${deletingMatch.awayTeamName}...`
            : "Deleting match..."
        }
      />
      <PageHeader
        title="Matches"
        description="View live scores and manage match fixtures"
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

      {liveCount > 0 && (
        <Card className="border-[var(--ready)]">
          <CardContent className="flex items-center gap-3 p-4 pt-4 text-sm">
            <Activity className="w-4 h-4 text-[var(--ready)]" aria-hidden="true" />
            <span className="text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">
                {liveCount} {liveCount === 1 ? "match is" : "matches are"} live now.
              </strong>{" "}
              Scores refresh by themselves every 10 seconds.
            </span>
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4 pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <Input
                placeholder="Search teams, tournaments, venues..."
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
                aria-label="Filter matches by status"
              >
                <option value="all">All Status</option>
                {MATCH_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Matches table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bgsunk)]">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Match</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Tournament</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Date &amp; Time (IST)</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Venue</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Score</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredMatches.map((match) => {
                  const chip = MATCH_STATUS_CHIP[match.status] ?? {
                    label: match.status,
                    status: "info" as const,
                  }
                  const hasScore = matchHasScore(match)
                  return (
                    <tr key={match.id} className="hover:bg-[var(--bgsunk)]">
                      <td className="px-4 py-4">
                        <Link href={`/matches/${match.id}`} className="group block">
                          <p className="font-medium text-[var(--text-primary)] group-hover:underline">
                            {match.homeTeamName} <span className="text-[var(--text-muted)]">vs</span>{" "}
                            {match.awayTeamName}
                          </p>
                          <p className="caption text-[var(--text-muted)]">
                            {[match.sportLabel, match.round].filter(Boolean).join(" · ")}
                          </p>
                        </Link>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-[var(--text-secondary)] truncate max-w-xs">
                          {match.tournamentName}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
                          {formatMatchDateTime(match.date)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-[var(--text-secondary)]">{match.venue || "-"}</p>
                      </td>
                      <td className="px-4 py-4">
                        <StatusChip status={chip.status} label={chip.label} size="sm" />
                      </td>
                      <td className="px-4 py-4">
                        {hasScore ? (
                          <span className="font-mono font-semibold text-[var(--text-primary)] whitespace-nowrap">
                            {match.homeScore} - {match.awayScore}
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">-</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/matches/${match.id}`} aria-label="Open scorecard">
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            </Link>
                          </Button>
                          {canManage && (
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/dashboard/matches/${match.id}/edit`} aria-label="Edit match">
                                <Edit className="w-4 h-4" aria-hidden="true" />
                              </Link>
                            </Button>
                          )}
                          {canDelete && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]"
                                  disabled={deletingId === match.id}
                                  aria-label="Delete match"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Match</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete &quot;{match.homeTeamName} vs{" "}
                                    {match.awayTeamName}&quot;? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => void handleDelete(match.id)}
                                    className="bg-[var(--blocked)] hover:bg-[var(--blocked)]/90"
                                  >
                                    Delete Match
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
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
            <div className="text-center py-12 px-4">
              <CalendarClock className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
              <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">
                No matches found
              </h3>
              <p className="text-[var(--text-muted)] mb-4">
                {matches.length === 0
                  ? "No matches have been scheduled yet."
                  : "Try adjusting your search or filters."}
              </p>
              {canManage && (
                <Button asChild>
                  <Link href="/dashboard/matches/new">
                    <Calendar className="w-4 h-4 mr-2" aria-hidden="true" />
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
