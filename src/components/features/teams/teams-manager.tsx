"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Users, Plus, Search, Filter, Edit, Trash2, Eye, Shield, Trophy } from "lucide-react"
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
import { deleteTeam } from "@/app/dashboard/teams/actions"
import {
  TEAM_STATUS_OPTIONS,
  TEAM_STATUS_TO_DB,
  isStaffRole,
  teamStatusChip,
  type DashboardTeam,
} from "@/lib/teams"
import { ActionLoader } from "@/components/ui/action-loader"

interface TeamsManagerProps {
  teams: DashboardTeam[]
  role: string
}

export function TeamsManager({ teams, role }: TeamsManagerProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [deletingId, setDeletingId] = React.useState<string | null>(null)

  const canCreate = isStaffRole(role)

  const filteredTeams = teams.filter((team) => {
    const query = searchQuery.trim().toLowerCase()
    const matchesSearch =
      !query ||
      team.name.toLowerCase().includes(query) ||
      (team.shortName ?? "").toLowerCase().includes(query) ||
      team.sportLabel.toLowerCase().includes(query) ||
      (team.captainName ?? "").toLowerCase().includes(query) ||
      team.tournamentName.toLowerCase().includes(query)
    const matchesStatus =
      statusFilter === "all" || team.status === TEAM_STATUS_TO_DB[statusFilter]
    return matchesSearch && matchesStatus
  })

  const deletingTeam = teams.find((team) => team.id === deletingId)

  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id)
    try {
      const result = await deleteTeam(id)
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Team deleted", description: `${name} has been deleted.` })
      router.refresh()
    } catch (err) {
      console.error("[teams] Delete failed:", err)
      toast({ title: "Error", description: "Could not delete the team. Please try again.", variant: "destructive" })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <ActionLoader
        show={Boolean(deletingId)}
        message={deletingTeam ? `Deleting ${deletingTeam.name}...` : "Deleting team..."}
      />
      <PageHeader
        title="Teams"
        description={canCreate ? "Manage teams and rosters" : "View teams and rosters"}
        action={
          canCreate && (
            <Button asChild>
              <Link href="/dashboard/teams/new">
                <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                Create Team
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
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <Input
                placeholder="Search teams, captains, tournaments..."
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
                aria-label="Filter teams by status"
              >
                <option value="all">All Status</option>
                {TEAM_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Teams Grid */}
      {filteredTeams.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTeams.map((team, index) => (
            <Card
              key={team.id}
              className="card-hover animate-fade-in"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-14 h-14 rounded-xl bg-[var(--ready-10)] flex items-center justify-center overflow-hidden shrink-0">
                      {team.logo ? (
                        <img
                          src={team.logo}
                          alt={`${team.name} logo`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Users className="w-7 h-7 text-[var(--ready)]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] truncate">
                        {team.name}
                      </h3>
                      <p className="caption text-[var(--text-muted)]">
                        {team.shortName ? `${team.shortName} · ` : ""}
                        {team.sportLabel}
                      </p>
                    </div>
                  </div>
                  <StatusChip status={teamStatusChip(team.status)} label={team.statusLabel} size="sm" />
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {team.memberCount}/{team.maxPlayers} members
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
                    <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">Captain: {team.captainName || "Not assigned"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
                    <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{team.tournamentName}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/dashboard/teams/${team.id}`}>
                      <Eye className="w-4 h-4 mr-1.5" aria-hidden="true" />
                      View Team
                    </Link>
                  </Button>
                  <div className="flex items-center gap-2">
                    {team.canEdit && (
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/dashboard/teams/${team.id}/edit`} aria-label={`Edit ${team.name}`}>
                          <Edit className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    )}
                    {team.canDelete && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]"
                            disabled={deletingId === team.id}
                            aria-label={`Delete ${team.name}`}
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Team</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete &quot;{team.name}&quot;? This action cannot be
                              undone and will remove all team members, matches, and standings for this team.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => void handleDelete(team.id, team.name)}
                              className="bg-[var(--blocked)] hover:bg-[var(--blocked)]/90"
                            >
                              Delete Team
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {filteredTeams.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">
              No teams found
            </h3>
            <p className="text-[var(--text-muted)] mb-4">
              {teams.length === 0
                ? "No teams exist yet. Create the first team for a tournament."
                : "Try adjusting your search or filters."}
            </p>
            {canCreate && (
              <Button asChild>
                <Link href="/dashboard/teams/new">
                  <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                  Create your first team
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
