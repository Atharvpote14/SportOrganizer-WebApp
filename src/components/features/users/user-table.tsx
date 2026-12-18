"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Search, Users, ShieldCheck, AlertCircle, CheckCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { StatusChip, type StatusVariant } from "@/components/ui/status-chip"
import { updateUserRole } from "@/app/dashboard/users/actions"
import { formatDate } from "@/lib/utils"

export interface UserRow {
  id: string
  name: string | null
  email: string
  image: string | null
  role: string
  createdAt: string
  teams: number
  captainedTeams: number
}

const roleConfig: Record<string, { label: string; variant: StatusVariant }> = {
  STUDENT: { label: "Student", variant: "info" },
  ORGANIZER: { label: "Organizer", variant: "ready" },
  ADMIN: { label: "Admin", variant: "waiting" },
  SUPER_ADMIN: { label: "Super Admin", variant: "blocked" },
}

const ROLES = ["STUDENT", "ORGANIZER", "ADMIN", "SUPER_ADMIN"]
const PRIMARY_SUPER_ADMIN_EMAIL = "support.sportorganizer@gmail.com"

function initials(name: string | null, email: string) {
  return (name || email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function UserTable({ users, currentUserId }: { users: UserRow[]; currentUserId: string }) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [roleFilter, setRoleFilter] = React.useState("all")
  const [savingId, setSavingId] = React.useState<string | null>(null)
  const [message, setMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null)

  const filtered = users.filter((u) => {
    const matchesQuery =
      (u.name || "").toLowerCase().includes(query.toLowerCase()) ||
      u.email.toLowerCase().includes(query.toLowerCase())
    const matchesRole = roleFilter === "all" || u.role === roleFilter
    return matchesQuery && matchesRole
  })

  const handleRoleChange = async (userId: string, role: string) => {
    setSavingId(userId)
    setMessage(null)
    try {
      const result = await updateUserRole(userId, role)
      if (result.ok) {
        setMessage({ type: "success", text: "User role updated" })
        router.refresh()
      } else {
        setMessage({ type: "error", text: result.error || "Could not update role" })
      }
    } catch {
      setMessage({ type: "error", text: "Could not update role" })
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="space-y-4">
      {message && (
        <div
          className={
            message.type === "success"
              ? "flex items-center gap-2 rounded-lg border border-[var(--ready)]/30 bg-[var(--ready-10)] px-4 py-3 text-sm text-[var(--ready-text)]"
              : "flex items-center gap-2 rounded-lg border border-[var(--blocked)]/30 bg-[var(--blocked-10)] px-4 py-3 text-sm text-[var(--blocked-text)]"
          }
          role="status"
        >
          {message.type === "success" ? (
            <CheckCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          {message.text}
        </div>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
              <Input
                placeholder="Search by name or email..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--bgsunk)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"
              aria-label="Filter by role"
            >
              <option value="all">All Roles</option>
              {ROLES.map((role) => (
                <option key={role} value={role}>{roleConfig[role].label}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bgsunk)]">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">User</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Role</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Teams</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Joined</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((u) => {
                  const role = roleConfig[u.role] || { label: u.role, variant: "info" as StatusVariant }
                  const locked = u.id === currentUserId || u.email === PRIMARY_SUPER_ADMIN_EMAIL
                  return (
                    <tr key={u.id} className="hover:bg-[var(--bgsunk)]/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bgsunk)] text-xs font-semibold text-[var(--text-secondary)]">
                            {initials(u.name, u.email)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                              {u.name || "Unnamed user"}
                              {u.id === currentUserId && (
                                <span className="ml-2 text-xs text-[var(--text-muted)]">(you)</span>
                              )}
                            </p>
                            <p className="truncate text-xs text-[var(--text-muted)]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusChip variant={role.variant} size="sm">{role.label}</StatusChip>
                      </td>
                      <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">
                        {u.teams} member · {u.captainedTeams} captain
                      </td>
                      <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <select
                          value={u.role}
                          disabled={locked || savingId === u.id}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)] disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label={`Role for ${u.email}`}
                          title={locked ? "This role is locked" : "Change role"}
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{roleConfig[r].label}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="py-12 text-center">
              <Users className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]" aria-hidden="true" />
              <p className="font-medium text-[var(--text-primary)]">No users found</p>
              <p className="text-sm text-[var(--text-muted)]">Try a different search or role filter.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <p className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Showing {filtered.length} of {users.length} users. Role changes apply on the user&apos;s next sign-in.
      </p>
    </div>
  )
}
