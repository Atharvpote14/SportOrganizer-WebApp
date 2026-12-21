"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Activity,
  Trophy,
  Plus,
  Search,
  Filter,
  Calendar,
  Users,
  Edit,
  Trash2,
  Eye,
} from "lucide-react"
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
import { deleteTournament } from "@/app/dashboard/tournaments/actions"
import { STATUS_OPTIONS, type DashboardTournament } from "@/lib/tournaments"
import { TournamentThumbnail } from "@/components/features/tournaments/tournament-thumbnail"
import { ActionLoader } from "@/components/ui/action-loader"

const statusConfig: Record<
  string,
  { label: string; status: "ready" | "waiting" | "warn" | "info" | "blocked" | "text-muted" }
> = {
  DRAFT: { label: "Draft", status: "waiting" },
  REGISTRATION_OPEN: { label: "Registration Open", status: "ready" },
  REGISTRATION_CLOSED: { label: "Registration Closed", status: "warn" },
  IN_PROGRESS: { label: "In Progress", status: "info" },
  COMPLETED: { label: "Completed", status: "text-muted" },
  CANCELLED: { label: "Cancelled", status: "blocked" },
}

interface TournamentsManagerProps {
  tournaments: DashboardTournament[]
  role: string
}

export function TournamentsManager({ tournaments, role }: TournamentsManagerProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [deletingId, setDeletingId] = React.useState<string | null>(null)

  const canManage = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(role)
  const canDelete = ["ADMIN", "SUPER_ADMIN"].includes(role)

  const filteredTournaments = tournaments.filter((t) => {
    const query = searchQuery.trim().toLowerCase()
    const matchesSearch =
      !query ||
      t.name.toLowerCase().includes(query) ||
      t.sportLabel.toLowerCase().includes(query)
    const matchesStatus = statusFilter === "all" || t.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const deletingTournament = tournaments.find((t) => t.id === deletingId)

  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id)
    try {
      const result = await deleteTournament(id)
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Tournament deleted", description: `${name} has been deleted.` })
      router.refresh()
    } catch (err) {
      console.error("[tournaments] Delete failed:", err)
      toast({ title: "Error", description: "Could not delete the tournament. Please try again.", variant: "destructive" })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <ActionLoader
        show={Boolean(deletingId)}
        message={deletingTournament ? `Deleting ${deletingTournament.name}...` : "Deleting tournament..."}
      />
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
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value.toUpperCase()}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tournaments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTournaments.map((tournament, index) => {
          const status = statusConfig[tournament.status] || { label: tournament.status, status: "text-muted" as const }
          return (
            <Card key={tournament.id} className="card-hover animate-fade-in overflow-hidden" style={{ animationDelay: `${index * 80}ms` }}>
              <div className="aspect-video relative overflow-hidden bg-gradient-to-br from-[var(--rail)] to-[var(--bgsunk)]">
                {tournament.thumbnailUrl && (
                  <>
                    <TournamentThumbnail
                      src={tournament.thumbnailUrl}
                      focusX={tournament.thumbnailFocusX}
                      focusY={tournament.thumbnailFocusY}
                      zoom={tournament.thumbnailZoom}
                      className="absolute inset-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" aria-hidden="true" />
                  </>
                )}
                <div className="absolute top-4 right-4">
                  <StatusChip status={status.status} label={status.label} size="sm" />
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-heading text-xl font-bold text-white truncate">{tournament.name}</p>
                  <p className="text-sm text-white/80 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    {new Date(tournament.startDate).toLocaleDateString()} -{" "}
                    {tournament.endDate ? new Date(tournament.endDate).toLocaleDateString() : "TBD"}
                  </p>
                </div>
              </div>
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4" aria-hidden="true" />
                    <span>{tournament.sportLabel}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" aria-hidden="true" />
                    <span>{tournament.registeredTeams}/{tournament.maxTeams} teams</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>{tournament.formatLabel}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                  <p className="caption text-[var(--text-muted)]">Venue: {tournament.location || "TBD"}</p>
                  <div className="flex items-center gap-2">
                    {tournament.status === "IN_PROGRESS" && (
                      <Button variant="outline" size="sm" asChild>
                        <Link
                          href={`/tournaments/${tournament.id}/live`}
                          aria-label={`Open live score for ${tournament.name}`}
                        >
                          <Activity className="w-4 h-4 mr-1" aria-hidden="true" />
                          Live Score
                        </Link>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/tournaments/${tournament.id}`} aria-label={`View ${tournament.name}`}>
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </Button>
                    {canManage && (
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/dashboard/tournaments/${tournament.id}/edit`} aria-label={`Edit ${tournament.name}`}>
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
                            disabled={deletingId === tournament.id}
                            aria-label={`Delete ${tournament.name}`}
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Tournament</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete &quot;{tournament.name}&quot;? This action cannot be undone and will remove all associated registrations, matches, and standings.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => void handleDelete(tournament.id, tournament.name)}
                              className="bg-[var(--blocked)] hover:bg-[var(--blocked)]/90"
                            >
                              Delete Tournament
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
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
            <p className="text-[var(--text-muted)] mb-4">
              {tournaments.length === 0 ? "No tournaments exist yet." : "Try adjusting your search or filters"}
            </p>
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
