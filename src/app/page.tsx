import { prisma } from "@/lib/prisma"
import { getLiveScoresForHome } from "@/lib/queries/matches"
import type { MatchScoreCardData } from "@/lib/matches"
import { HomeContent, type HomeTournament } from "@/components/features/home/home-content"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  let tournaments: HomeTournament[] = []
  let liveMatches: MatchScoreCardData[] = []
  let upcomingMatches: MatchScoreCardData[] = []

  try {
    const rows = await prisma.tournament.findMany({
      where: {
        isPublic: true,
        status: { in: ["REGISTRATION_OPEN", "REGISTRATION_CLOSED", "IN_PROGRESS"] },
      },
      orderBy: { startDate: "asc" },
      take: 6,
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
      sportName: t.sport
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase()),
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
    console.error("[home] Failed to load upcoming tournaments from the database:", error)
  }

  try {
    const scores = await getLiveScoresForHome()
    liveMatches = scores.live
    upcomingMatches = scores.upcoming
  } catch (error) {
    console.error("[home] Failed to load live scores from the database:", error)
  }

  return (
    <HomeContent
      tournaments={tournaments}
      liveMatches={liveMatches}
      upcomingMatches={upcomingMatches}
    />
  )
}
