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
    registration_closed: "waiting",
    pending: "waiting",
    completed: "ready",
    draft: "info",
    cancelled: "info",
  }

  const status = statusClasses[tournamentStatus] || "info"

return (
    <Card className="card-hover">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-xl">{name}</h3>
          <StatusChip
            status={status}
            label={status === "ready" ? "Published" :
                   status === "waiting" ? "Pending" :
                   status === "blocked" ? "Blocked" :
                   status === "info" ? "Info" : "Other"}
          />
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
            <span className="font-medium">{name}</span>
          </div>
        </CardFooter>
      </div>
    </Card>
  )
}