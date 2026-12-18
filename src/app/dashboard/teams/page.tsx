"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  Users,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  UserPlus,
  Shield,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusChip } from "@/components/ui/status-chip"
import { PageHeader } from "@/components/layout/page-header"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const sampleTeams = [
  {
    id: "1",
    name: "Riverside FC",
    sport: "Football",
    captain: "John Smith",
    members: 18,
    maxMembers: 22,
    status: "active",
    tournament: "Inter-College Football Championship",
    role: "captain",
  },
  {
    id: "2",
    name: "City Eagles",
    sport: "Basketball",
    captain: "Sarah Johnson",
    members: 12,
    maxMembers: 15,
    status: "active",
    tournament: "Basketball League 2025",
    role: "member",
  },
  {
    id: "3",
    name: "Summit Strikers",
    sport: "Cricket",
    captain: "Mike Wilson",
    members: 11,
    maxMembers: 15,
    status: "pending",
    tournament: "Cricket Premier Cup",
    role: "captain",
  },
  {
    id: "4",
    name: "Valley Vipers",
    sport: "Volleyball",
    captain: "Emma Davis",
    members: 10,
    maxMembers: 12,
    status: "active",
    tournament: "Volleyball Championship",
    role: "member",
  },
]

const statusConfig = {
  active: { label: "Active", color: "ready" as const },
  pending: { label: "Pending Approval", color: "warn" as const },
  inactive: { label: "Inactive", color: "blocked" as const },
  recruiting: { label: "Recruiting", color: "info" as const },
}

export default function TeamsPage() {
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")

  const filteredTeams = sampleTeams.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.sport.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.captain.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || t.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const canManage = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(userRole)

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Teams"
        description="Manage your teams and rosters"
        action={
          <Button asChild>
            <Link href="/dashboard/teams/new">
              <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
              Create Team
            </Link>
          </Button>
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
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending Approval</option>
                <option value="inactive">Inactive</option>
                <option value="recruiting">Recruiting</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTeams.map((team, index) => {
          const status = statusConfig[team.status as keyof typeof statusConfig] || { label: team.status, color: "text-muted" as const }
          return (
            <Card key={team.id} className="card-hover animate-fade-in" style={{ animationDelay: `${index * 80}ms` }}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-[var(--ready-10)] flex items-center justify-center">
                      <Users className="w-7 h-7 text-[var(--ready)]" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)]">{team.name}</h3>
                      <p className="caption text-[var(--text-muted)]">{team.sport}</p>
                    </div>
                  </div>
                  <StatusChip status={status.color} label={status.label} size="sm" />
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                    <div className="flex items-center gap-1">
                      <UserPlus className="w-4 h-4" aria-hidden="true" />
                      <span>{team.members}/{team.maxMembers} members</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Shield className="w-4 h-4" aria-hidden="true" />
                      <span className="capitalize">{team.role}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
                    <p className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      Captain: {team.captain}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
                    <p className="flex items-center gap-1 truncate">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      {team.tournament}
                    </p>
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
                    {canManage && (
                      <>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/dashboard/teams/${team.id}/edit`}>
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

      {filteredTeams.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">No teams found</h3>
            <p className="text-[var(--text-muted)] mb-4">You haven&apos;t joined or created any teams yet</p>
            <Button asChild>
              <Link href="/dashboard/teams/new">
                <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                Create your first team
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}