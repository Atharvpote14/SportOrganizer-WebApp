"use client"

import Link from "next/link"
import { StatusChip } from "@/components/ui/status-chip"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { ArrowRight } from "lucide-react"
import { TournamentThumbnail } from "@/components/features/tournaments/tournament-thumbnail"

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
    thumbnailUrl?: string | null
    thumbnailFocusX?: number
    thumbnailFocusY?: number
    thumbnailZoom?: number
  }
}

export default function TournamentCard({ tournament }: TournamentCardProps) {
  const { id, name, sportName, status: tournamentStatus, startDate, endDate, location, maxTeams, registeredTeams, thumbnailUrl, thumbnailFocusX, thumbnailFocusY, thumbnailZoom } = tournament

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
    <Card className="card-hover overflow-hidden">
      {thumbnailUrl && (
        <div className="relative aspect-video w-full overflow-hidden bg-[var(--bgsunk)]">
          <TournamentThumbnail
            src={thumbnailUrl}
            focusX={thumbnailFocusX ?? 50}
            focusY={thumbnailFocusY ?? 50}
            zoom={thumbnailZoom ?? 1}
          />
        </div>
      )}
      <Link href={`/tournaments/${id}`} className="block p-6">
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
          <div className="flex w-full justify-between items-center">
            <span className="text-sm font-mono text-[var(--text-muted)]">Status</span>
            <span className="font-medium flex items-center gap-1">
              {statusLabel}
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
            </span>
          </div>
        </CardFooter>
      </Link>
    </Card>
  )
}
