import type { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { sportLabel, statusLabel } from "@/lib/tournaments"
import {
  toIstDateTimeInput,
  type MatchEditData,
  type MatchFormOptionsData,
  type MatchScoreCardData,
} from "@/lib/matches"

const cardInclude = {
  homeTeam: { select: { id: true, name: true, shortName: true, logo: true } },
  awayTeam: { select: { id: true, name: true, shortName: true, logo: true } },
  tournament: { select: { id: true, name: true, sport: true } },
} satisfies Prisma.MatchInclude

type MatchWithTeams = Prisma.MatchGetPayload<{ include: typeof cardInclude }>

function toCard(m: MatchWithTeams): MatchScoreCardData {
  return {
    id: m.id,
    tournamentId: m.tournament.id,
    tournamentName: m.tournament.name,
    sport: m.tournament.sport,
    sportLabel: sportLabel(m.tournament.sport),
    round: m.round,
    venue: m.venue,
    date: m.date.toISOString(),
    status: m.status,
    homeTeamId: m.homeTeamId,
    homeTeamName: m.homeTeam.name,
    homeTeamShortName: m.homeTeam.shortName,
    homeTeamLogo: m.homeTeam.logo,
    awayTeamId: m.awayTeamId,
    awayTeamName: m.awayTeam.name,
    awayTeamShortName: m.awayTeam.shortName,
    awayTeamLogo: m.awayTeam.logo,
    homeScore: m.homeScore,
    awayScore: m.awayScore,
    homeScoreDetail: m.homeScoreDetail,
    awayScoreDetail: m.awayScoreDetail,
    resultText: m.resultText,
    resultInfo: m.resultInfo,
    lastEventText: m.lastEventText,
    lastEventAt: m.lastEventAt ? m.lastEventAt.toISOString() : null,
  }
}

export async function getLiveScoresForHome(): Promise<{
  live: MatchScoreCardData[]
  upcoming: MatchScoreCardData[]
}> {
  const [live, upcoming] = await Promise.all([
    prisma.match.findMany({
      where: { status: "LIVE", tournament: { isPublic: true } },
      orderBy: { date: "asc" },
      take: 6,
      include: cardInclude,
    }),
    prisma.match.findMany({
      where: {
        status: "SCHEDULED",
        date: { gte: new Date() },
        tournament: { isPublic: true },
      },
      orderBy: { date: "asc" },
      take: 3,
      include: cardInclude,
    }),
  ])

  return { live: live.map(toCard), upcoming: upcoming.map(toCard) }
}

export interface PublicLiveScoresData {
  live: MatchScoreCardData[]
  upcoming: MatchScoreCardData[]
  recent: MatchScoreCardData[]
}

/** Live, upcoming, and recent public matches for the /matches live scores page. */
export async function getPublicLiveScores(): Promise<PublicLiveScoresData> {
  const [live, upcoming, recent] = await Promise.all([
    prisma.match.findMany({
      where: { status: "LIVE", tournament: { isPublic: true } },
      orderBy: { date: "asc" },
      take: 12,
      include: cardInclude,
    }),
    prisma.match.findMany({
      where: {
        status: "SCHEDULED",
        date: { gte: new Date() },
        tournament: { isPublic: true },
      },
      orderBy: { date: "asc" },
      take: 12,
      include: cardInclude,
    }),
    prisma.match.findMany({
      where: { status: "COMPLETED", tournament: { isPublic: true } },
      orderBy: { date: "desc" },
      take: 12,
      include: cardInclude,
    }),
  ])

  return {
    live: live.map(toCard),
    upcoming: upcoming.map(toCard),
    recent: recent.map(toCard),
  }
}

export interface TournamentLiveData {
  id: string
  name: string
  sportLabel: string
  status: string
  statusLabel: string
  venue: string | null
  isPublic: boolean
  teamsCount: number
  teams: Array<{ id: string; name: string; shortName: string | null }>
  matches: MatchScoreCardData[]
}

const liveStatusRank: Record<string, number> = {
  LIVE: 0,
  SCHEDULED: 1,
  POSTPONED: 2,
  COMPLETED: 3,
  CANCELLED: 4,
}

/** Live score page data for one tournament. Live matches come first. */
export async function getTournamentLiveData(
  tournamentId: string
): Promise<TournamentLiveData | null> {
  const t = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    select: {
      id: true,
      name: true,
      sport: true,
      status: true,
      venue: true,
      isPublic: true,
      _count: { select: { teams: true } },
      teams: {
        orderBy: { name: "asc" },
        select: { id: true, name: true, shortName: true },
      },
      matches: {
        include: cardInclude,
        orderBy: { date: "asc" },
      },
    },
  })

  if (!t) return null

  const matches = t.matches
    .map(toCard)
    .sort(
      (a, b) =>
        (liveStatusRank[a.status] ?? 9) - (liveStatusRank[b.status] ?? 9) ||
        new Date(a.date).getTime() - new Date(b.date).getTime()
    )

  return {
    id: t.id,
    name: t.name,
    sportLabel: sportLabel(t.sport),
    status: t.status,
    statusLabel: statusLabel(t.status),
    venue: t.venue,
    isPublic: t.isPublic,
    teamsCount: t._count.teams,
    teams: t.teams,
    matches,
  }
}

export interface MatchDetailData extends MatchScoreCardData {
  notes: string | null
  isPublic: boolean
  tournamentStatus: string
  tournamentStatusLabel: string
}

export async function getMatchDetail(id: string): Promise<MatchDetailData | null> {
  const m = await prisma.match.findUnique({
    where: { id },
    include: {
      ...cardInclude,
      tournament: { select: { id: true, name: true, sport: true, status: true, isPublic: true } },
    },
  })

  if (!m) return null

  return {
    ...toCard(m),
    notes: m.notes,
    isPublic: m.tournament.isPublic,
    tournamentStatus: m.tournament.status,
    tournamentStatusLabel: statusLabel(m.tournament.status),
  }
}

export async function getMatchesForDashboard(): Promise<MatchScoreCardData[]> {
  const rows = await prisma.match.findMany({
    orderBy: { date: "desc" },
    include: cardInclude,
  })
  return rows.map(toCard)
}

export async function getMatchFormOptions(): Promise<MatchFormOptionsData> {
  const [tournaments, teams] = await Promise.all([
    prisma.tournament.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, sport: true },
    }),
    prisma.team.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        shortName: true,
        logo: true,
        tournamentId: true,
        tournament: { select: { name: true } },
      },
    }),
  ])

  return {
    tournaments: tournaments.map((t) => ({
      id: t.id,
      name: t.name,
      sportLabel: sportLabel(t.sport),
    })),
    teams: teams.map((team) => ({
      id: team.id,
      name: team.name,
      shortName: team.shortName,
      logo: team.logo,
      tournamentId: team.tournamentId,
      tournamentName: team.tournament.name,
    })),
  }
}

export async function getMatchForEdit(id: string): Promise<MatchEditData | null> {
  const m = await prisma.match.findUnique({
    where: { id },
    select: {
      id: true,
      tournamentId: true,
      homeTeamId: true,
      awayTeamId: true,
      date: true,
      venue: true,
      round: true,
      status: true,
      homeScore: true,
      awayScore: true,
      homeScoreDetail: true,
      awayScoreDetail: true,
      resultText: true,
      resultInfo: true,
      notes: true,
    },
  })

  if (!m) return null

  return {
    id: m.id,
    form: {
      tournamentId: m.tournamentId,
      homeTeamId: m.homeTeamId,
      awayTeamId: m.awayTeamId,
      date: toIstDateTimeInput(m.date),
      venue: m.venue ?? "",
      round: m.round ?? "",
      status: m.status,
      homeScore: m.homeScore,
      awayScore: m.awayScore,
      homeScoreDetail: m.homeScoreDetail ?? "",
      awayScoreDetail: m.awayScoreDetail ?? "",
      resultText: m.resultText ?? "",
      resultInfo: m.resultInfo ?? "",
      notes: m.notes ?? "",
    },
  }
}
