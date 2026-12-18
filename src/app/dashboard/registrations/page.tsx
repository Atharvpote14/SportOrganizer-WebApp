"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import {
  ClipboardList,
  Search,
  Filter,
  UserCheck,
  UserX,
  MoreVertical,
  Eye,
  Mail,
  Download,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusChip } from "@/components/ui/status-chip"
import { PageHeader } from "@/components/layout/page-header"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const sampleRegistrations = [
  {
    id: "1",
    teamName: "Riverside FC",
    tournament: "Inter-College Football Championship",
    captain: "John Smith",
    captainEmail: "john@riverside.edu",
    players: 18,
    status: "pending",
    submittedAt: "2025-03-10T14:30:00",
    sport: "Football",
  },
  {
    id: "2",
    teamName: "Lakeview United",
    tournament: "Inter-College Football Championship",
    captain: "Sarah Johnson",
    captainEmail: "sarah@lakeview.edu",
    players: 20,
    status: "approved",
    submittedAt: "2025-03-09T10:15:00",
    sport: "Football",
  },
  {
    id: "3",
    teamName: "Mountain Rangers",
    tournament: "Inter-College Football Championship",
    captain: "Mike Wilson",
    captainEmail: "mike@mountain.edu",
    players: 16,
    status: "rejected",
    submittedAt: "2025-03-08T16:45:00",
    sport: "Football",
  },
  {
    id: "4",
    teamName: "City Eagles",
    tournament: "Basketball League 2025",
    captain: "Emma Davis",
    captainEmail: "emma@city.edu",
    players: 12,
    status: "pending",
    submittedAt: "2025-03-11T09:20:00",
    sport: "Basketball",
  },
  {
    id: "5",
    teamName: "Valley Vipers",
    tournament: "Basketball League 2025",
    captain: "Alex Chen",
    captainEmail: "alex@valley.edu",
    players: 14,
    status: "approved",
    submittedAt: "2025-03-10T11:00:00",
    sport: "Basketball",
  },
]

const statusConfig = {
  pending: { label: "Pending Review", color: "warn" as const },
  approved: { label: "Approved", color: "ready" as const },
  rejected: { label: "Rejected", color: "blocked" as const },
  waitlisted: { label: "Waitlisted", color: "info" as const },
}

export default function RegistrationsPage() {
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role || "STUDENT"
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")

  // Check if user has ORGANIZER+ role
  const canManage = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(userRole)

  if (!canManage) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Registrations"
          description="Manage tournament registrations"
        />
        <Card className="text-center py-12">
          <CardContent>
            <ClipboardList className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">Access Restricted</h3>
            <p className="text-[var(--text-muted)] mb-4">This page requires ORGANIZER role or higher.</p>
            <p className="text-sm text-[var(--text-muted)]">Your current role: {userRole}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const filteredRegistrations = sampleRegistrations.filter((r) => {
    const matchesSearch = r.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.tournament.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.captain.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || r.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Registrations"
        description="Review and manage tournament registrations"
        action={
          <Button variant="outline" asChild>
            <Link href="/dashboard/registrations/export">
              <Download className="w-4 h-4 mr-2" aria-hidden="true" />
              Export CSV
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
                placeholder="Search registrations..."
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
                <option value="pending">Pending Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="waitlisted">Waitlisted</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Registrations Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bgsunk)]">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Team</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Tournament</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Captain</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Players</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Submitted</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredRegistrations.map((reg, index) => {
                  const status = statusConfig[reg.status as keyof typeof statusConfig] || { label: reg.status, color: "text-muted" as const }
                  return (
                    <tr key={reg.id} className="hover:bg-[var(--bgsunk)] animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">{reg.teamName}</p>
                          <p className="caption text-[var(--text-muted)] capitalize">{reg.sport}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-[var(--text-secondary)] truncate max-w-xs">{reg.tournament}</p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>{reg.captain.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">{reg.captain}</p>
                            <p className="caption text-[var(--text-muted)]">{reg.captainEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-mono text-sm text-[var(--text-primary)]">{reg.players} players</span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-[var(--text-secondary)]">{formatDate(reg.submittedAt)}</p>
                      </td>
                      <td className="px-4 py-4">
                        <StatusChip status={status.color} label={status.label} size="sm" />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/dashboard/registrations/${reg.id}`}>
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            </Link>
                          </Button>
                          {reg.status === "pending" && (
                            <>
                              <Button variant="ghost" size="sm" className="text-[var(--ready)] hover:bg-[var(--ready-10)]" title="Approve">
                                <UserCheck className="w-4 h-4" aria-hidden="true" />
                              </Button>
                              <Button variant="ghost" size="sm" className="text-[var(--blocked)] hover:bg-[var(--blocked-10)]" title="Reject">
                                <UserX className="w-4 h-4" aria-hidden="true" />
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
          {filteredRegistrations.length === 0 && (
            <div className="text-center py-12">
              <ClipboardList className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-4" aria-hidden="true" />
              <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)] mb-2">No registrations found</h3>
              <p className="text-[var(--text-muted)]">Try adjusting your search or filters</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}