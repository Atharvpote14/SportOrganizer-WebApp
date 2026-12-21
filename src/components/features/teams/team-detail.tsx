"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  Edit,
  Mail,
  Shield,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  X,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import {
  MEMBER_ROLE_OPTIONS,
  teamStatusChip,
  type TeamDetailData,
} from "@/lib/teams"
import {
  addTeamMember,
  deleteTeam,
  removeTeamMember,
} from "@/app/dashboard/teams/actions"

interface TeamDetailProps {
  team: TeamDetailData
}

const selectClass =
  "bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)] min-h-[40px]"

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function TeamDetail({ team }: TeamDetailProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [isAdding, setIsAdding] = React.useState(false)
  const [removingId, setRemovingId] = React.useState<string | null>(null)
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState("player")

  const memberCount = team.members.length
  const rosterFull = memberCount >= team.maxPlayers

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const result = await deleteTeam(team.id)
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Team deleted", description: `${team.name} has been permanently deleted.` })
      router.push("/dashboard/teams")
      router.refresh()
    } catch (err) {
      console.error("[teams] Delete failed:", err)
      toast({ title: "Error", description: "Could not delete the team. Please try again.", variant: "destructive" })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      toast({ title: "Error", description: "Enter the email of a registered user.", variant: "destructive" })
      return
    }
    setIsAdding(true)
    try {
      const result = await addTeamMember(team.id, { email, role })
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Member added", description: `${email.trim()} was added to ${team.name}.` })
      setEmail("")
      setRole("player")
      router.refresh()
    } catch (err) {
      console.error("[teams] Add member failed:", err)
      toast({ title: "Error", description: "Could not add the member. Please try again.", variant: "destructive" })
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemoveMember = async (memberId: string, name: string) => {
    setRemovingId(memberId)
    try {
      const result = await removeTeamMember(team.id, memberId)
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Member removed", description: `${name} was removed from ${team.name}.` })
      router.refresh()
    } catch (err) {
      console.error("[teams] Remove member failed:", err)
      toast({ title: "Error", description: "Could not remove the member. Please try again.", variant: "destructive" })
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <ActionLoader show={isDeleting} message={`Deleting ${team.name}...`} />
      <PageHeader
        title={team.name}
        description={`${team.shortName ? `${team.shortName} · ` : ""}${team.sportLabel} · ${team.tournamentName}`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard/teams">
                <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                Back to Teams
              </Link>
            </Button>
            {team.canEdit && (
              <Button variant="outline" asChild>
                <Link href={`/dashboard/teams/${team.id}/edit`}>
                  <Edit className="w-4 h-4 mr-2" aria-hidden="true" />
                  Edit
                </Link>
              </Button>
            )}
            {team.canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]"
                    disabled={isDeleting}
                  >
                    <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete team</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete &quot;{team.name}&quot;? This action cannot be
                      undone. All team data, members, matches, and standings will be permanently removed.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => void handleDelete()}
                      className="bg-[var(--blocked)] hover:bg-[var(--blocked)]/90"
                    >
                      Delete Team
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Team Info */}
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-[var(--ready-10)] flex items-center justify-center overflow-hidden shrink-0">
                  {team.logo ? (
                    <img
                      src={team.logo}
                      alt={`${team.name} logo`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Users className="w-8 h-8 text-[var(--ready)]" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-xl font-bold text-[var(--text-primary)]">
                      {team.name}
                    </h2>
                    <StatusChip status={teamStatusChip(team.status)} label={team.statusLabel} size="sm" />
                  </div>
                  <p className="text-sm text-[var(--text-muted)]">
                    {team.shortName ? `${team.shortName} · ` : ""}
                    {team.sportLabel}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 pt-4 border-t border-[var(--border)] text-sm">
                <div className="flex items-start gap-2">
                  <Trophy className="w-4 h-4 mt-0.5 text-[var(--text-muted)]" aria-hidden="true" />
                  <div>
                    <p className="text-[var(--text-muted)]">Tournament</p>
                    <Link
                      href={`/tournaments/${team.tournamentId}`}
                      className="text-[var(--text-primary)] hover:underline"
                    >
                      {team.tournamentName}
                    </Link>
                    <p className="text-xs text-[var(--text-muted)]">{team.tournamentStatusLabel}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Shield className="w-4 h-4 mt-0.5 text-[var(--text-muted)]" aria-hidden="true" />
                  <div>
                    <p className="text-[var(--text-muted)]">Captain</p>
                    <p className="text-[var(--text-primary)]">{team.captainName || "Not assigned"}</p>
                    {team.captainEmail && (
                      <p className="text-xs text-[var(--text-muted)] break-all">{team.captainEmail}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Users className="w-4 h-4 mt-0.5 text-[var(--text-muted)]" aria-hidden="true" />
                  <div>
                    <p className="text-[var(--text-muted)]">Squad Size</p>
                    <p className="text-[var(--text-primary)]">
                      {memberCount} / {team.maxPlayers} members
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 mt-0.5 text-[var(--text-muted)]" aria-hidden="true" />
                  <div>
                    <p className="text-[var(--text-muted)]">Created</p>
                    <p className="text-[var(--text-primary)]">{new Date(team.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Roster */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--ready)]" aria-hidden="true" />
                Roster ({memberCount}/{team.maxPlayers})
              </CardTitle>
              <CardDescription>Players, coaches, and managers in this team</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {team.canManageMembers && (
                <form onSubmit={handleAddMember} className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                  <div>
                    <Label htmlFor="memberEmail">Add member by email</Label>
                    <Input
                      id="memberEmail"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="player@example.com"
                      disabled={isAdding || rosterFull}
                    />
                  </div>
                  <div>
                    <Label htmlFor="memberRole">Role</Label>
                    <select
                      id="memberRole"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className={`${selectClass} w-full`}
                      disabled={isAdding || rosterFull}
                    >
                      {MEMBER_ROLE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button type="submit" disabled={isAdding || rosterFull}>
                    <UserPlus className="w-4 h-4 mr-2" aria-hidden="true" />
                    {isAdding ? "Adding..." : "Add"}
                  </Button>
                </form>
              )}
              {team.canManageMembers && rosterFull && (
                <p className="text-sm text-[var(--warn)]">
                  This team is full ({team.maxPlayers} members). Raise the maximum players in Edit to add
                  more.
                </p>
              )}

              {team.members.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">No members in this team yet.</p>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {team.members.map((member) => {
                    const canRemove =
                      team.canManageMembers && member.role !== "CAPTAIN" && member.userId !== team.captainId
                    return (
                      <li key={member.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-[var(--bgsunk)] border border-[var(--border)] flex items-center justify-center text-xs font-semibold text-[var(--text-secondary)] overflow-hidden shrink-0">
                            {member.image ? (
                              <img
                                src={member.image}
                                alt={member.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              initials(member.name)
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                              {member.name}
                            </p>
                            <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 truncate">
                              <Mail className="w-3 h-3" aria-hidden="true" />
                              {member.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <StatusChip
                            status={member.role === "CAPTAIN" ? "ready" : "info"}
                            label={member.roleLabel}
                            size="sm"
                          />
                          {canRemove && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => void handleRemoveMember(member.id, member.name)}
                              disabled={removingId === member.id}
                              className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]"
                              aria-label={`Remove ${member.name}`}
                            >
                              <X className="w-4 h-4" aria-hidden="true" />
                            </Button>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Team Statistics</CardTitle>
              <CardDescription>From completed matches</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-[var(--text-muted)]">Matches Played</p>
                <p className="font-mono text-lg text-[var(--text-primary)]">{team.stats.played}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Scheduled / Total</p>
                <p className="font-mono text-lg text-[var(--text-primary)]">{team.matchesCount}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Wins</p>
                <p className="font-mono text-lg text-[var(--ready)]">{team.stats.won}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Draws</p>
                <p className="font-mono text-lg text-[var(--info)]">{team.stats.drawn}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Losses</p>
                <p className="font-mono text-lg text-[var(--blocked)]">{team.stats.lost}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Team Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-[var(--text-muted)]">Team ID</p>
                <p className="font-mono text-xs text-[var(--text-primary)] break-all">{team.id}</p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Last Updated</p>
                <p className="text-[var(--text-primary)]">{new Date(team.updatedAt).toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
