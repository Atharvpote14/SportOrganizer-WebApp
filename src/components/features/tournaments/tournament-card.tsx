"use client"

import { cn } from "@/lib/utils"
import { StatusChip } from "@/components/ui/status-chip"
import { Card, CardContent, CardFooter } from "@/components/ui/card"

export type TournamentCardProps = {
  tournament: {
    id: string
    name: string
    sportName: string
    status: string
    startDate?: string
    endDate?: string
    location?: string | null
    maxTeams: number
    registeredTeams: number
  }
}

export default function TournamentCard({ tournament }: TournamentCardProps) {
  const { id, name, sportName, status: tournamentStatus, startDate, endDate, location, maxTeams, registeredTeams } = tournament

  const statusClasses: Record<string, "ready" | "waiting" | "blocked" | "info"> = {
    published: "ready",
    REGISTRATION_OPEN: "ready",
    registration_closed: "waiting",
    REGISTRATION_CLOSED: "waiting",
    IN_PROGRESS: "ready",
    pending: "waiting",
    completed: "ready",
    COMPLETED: "ready",
    draft: "info",
    DRAFT: "info",
    cancelled: "info",
    CANCELLED: "info",
  }

  const statusLabels: Record<string, string> = {
    published: "Published",
    REGISTRATION_OPEN: "Registration Open",
    registration_closed: "Registration Closed",
    REGISTRATION_CLOSED: "Registration Closed",
    IN_PROGRESS: "In Progress",
    pending: "Pending",
    completed: "Completed",
    COMPLETED: "Completed",
    draft: "Draft",
    DRAFT: "Draft",
    cancelled: "Cancelled",
    CANCELLED: "Cancelled",
  }

  const status = statusClasses[tournamentStatus] || "info"
  const statusLabel = statusLabels[tournamentStatus] || "Other"

return (
    <Card className="card-hover">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-xl">{name}</h3>
          <StatusChip status={status} label={statusLabel} />
        </div>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-[var(--text-muted)]">Sport:</span>
              <span className="text-sm font-medium text-[var(--text-primary)]">{sportName}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-[var(--text-muted)]">Dates:</span>
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {startDate ? startDate.split('T')[0] : 'N/A'}
                {endDate && ' – ' + endDate.split('T')[0]}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-[var(--text-muted)]">Location:</span>
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {location || 'Online'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-[var(--text-muted)]">Teams:</span>
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {registeredTeams} / {maxTeams}
              </span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="pt-4 border-t border-[var(--border)]">
          <div className="flex justify-between">
            <span className="text-sm font-mono text-[var(--text-muted)]">Status</span>
            <span className="font-medium">{statusLabel}</span>
          </div>
        </CardFooter>
      </div>
    </Card>
  )
}