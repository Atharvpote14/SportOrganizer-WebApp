import { prisma } from "@/lib/prisma"
import { sportLabel } from "@/lib/tournaments"
import { PublicTournamentsList } from "@/components/features/tournaments/public-tournaments-list"
import type { TournamentCardProps } from "@/components/features/tournaments/tournament-card"

export const dynamic = "force-dynamic"

export default async function TournamentsPage() {
  let tournaments: TournamentCardProps["tournament"][] = []

  try {
    const rows = await prisma.tournament.findMany({
      where: { isPublic: true, status: { not: "DRAFT" } },
      orderBy: { startDate: "asc" },
      select: {
        id: true,
        name: true,
        sport: true,
        status: true,
        startDate: true,
        endDate: true,
        venue: true,
        maxTeams: true,
        thumbnailUrl: true,
        thumbnailFocusX: true,
        thumbnailFocusY: true,
        thumbnailZoom: true,
        _count: { select: { teams: true } },
      },
    })

    tournaments = rows.map((t) => ({
      id: t.id,
      name: t.name,
      sportName: sportLabel(t.sport),
      status: t.status,
      startDate: t.startDate.toISOString(),
      endDate: t.endDate ? t.endDate.toISOString() : undefined,
      location: t.venue,
      maxTeams: t.maxTeams,
      registeredTeams: t._count.teams,
      thumbnailUrl: t.thumbnailUrl,
      thumbnailFocusX: t.thumbnailFocusX,
      thumbnailFocusY: t.thumbnailFocusY,
      thumbnailZoom: t.thumbnailZoom,
    }))
  } catch (error) {
    console.error("[tournaments] Failed to load public tournaments:", error)
  }

  return <PublicTournamentsList tournaments={tournaments} />
}
