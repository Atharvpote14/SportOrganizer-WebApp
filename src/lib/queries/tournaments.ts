import { prisma } from "@/lib/prisma"
import type { MatchScoreCardData } from "@/lib/matches"
import {
  DB_TO_FORMAT,
  DB_TO_SPORT,
  DB_TO_STATUS,
  formatLabel,
  sportLabel,
  statusLabel,
  toDateInput,
  toDateTimeInput,
  type DashboardTournament,
  type TournamentFormInput,
} from "@/lib/tournaments"

export async function getTournamentsForDashboard(): Promise<DashboardTournament[]> {
  const tournaments = await prisma.tournament.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      sport: true,
      format: true,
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

  return tournaments.map((t) => ({
    id: t.id,
    name: t.name,
    sport: t.sport,
    sportLabel: sportLabel(t.sport),
    format: t.format,
    formatLabel: formatLabel(t.format),
    status: t.status,
    startDate: t.startDate.toISOString(),
    endDate: t.endDate ? t.endDate.toISOString() : null,
    location: t.venue,
    maxTeams: t.maxTeams,
    registeredTeams: t._count.teams,
    thumbnailUrl: t.thumbnailUrl,
    thumbnailFocusX: t.thumbnailFocusX,
    thumbnailFocusY: t.thumbnailFocusY,
    thumbnailZoom: t.thumbnailZoom,
  }))
}

export interface TournamentEditData {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  registrationsCount: number
  matchesCount: number
  form: TournamentFormInput
  teams: Array<{ id: string; name: string; shortName: string | null }>
}

export async function getTournamentForEdit(id: string): Promise<TournamentEditData | null> {
  const t = await prisma.tournament.findUnique({
    where: { id },
    include: {
      _count: { select: { registrations: true, matches: true } },
      teams: {
        orderBy: { name: "asc" },
        select: { id: true, name: true, shortName: true },
      },
    },
  })

  if (!t) return null

  const form: TournamentFormInput = {
    name: t.name,
    shortName: t.shortName ?? "",
    sport: DB_TO_SPORT[t.sport] ?? "other",
    format: DB_TO_FORMAT[t.format] ?? "knockout",
    status: DB_TO_STATUS[t.status] ?? "draft",
    description: t.description ?? "",
    thumbnailUrl: t.thumbnailUrl ?? "",
    thumbnailFocusX: t.thumbnailFocusX,
    thumbnailFocusY: t.thumbnailFocusY,
    thumbnailZoom: t.thumbnailZoom,
    venue: t.venue ?? "",
    address: t.address ?? "",
    city: t.city ?? "",
    state: t.state ?? "",
    country: t.country ?? "India",
    startDate: toDateInput(t.startDate),
    endDate: toDateInput(t.endDate),
    registrationStart: toDateTimeInput(t.registrationStart),
    registrationEnd: toDateTimeInput(t.registrationEnd),
    maxTeams: t.maxTeams,
    minPlayersPerTeam: t.minPlayersPerTeam,
    maxPlayersPerTeam: t.maxPlayersPerTeam,
    entryFee: t.entryFee,
    prizePool: t.prizePool,
    rules: t.rules ?? "",
    contactEmail: t.contactEmail ?? "",
    contactPhone: t.contactPhone ?? "",
    isPublic: t.isPublic,
    allowWaitlist: t.allowWaitlist,
    requireApproval: t.requireApproval,
  }

  return {
    id: t.id,
    name: t.name,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    registrationsCount: t._count.registrations,
    matchesCount: t._count.matches,
    form,
    teams: t.teams,
  }
}

export type TournamentDetailMatch = MatchScoreCardData

export interface TournamentDetailTeam {
  id: string
  name: string
  shortName: string | null
  logo: string | null
  status: string
}

export interface TournamentDetailData {
  id: string
  name: string
  shortName: string | null
  description: string | null
  rules: string | null
  sportLabel: string
  formatLabel: string
  status: string
  statusLabel: string
  startDate: string
  endDate: string | null
  venue: string | null
  address: string | null
  city: string | null
  state: string | null
  country: string | null
  maxTeams: number
  registeredTeams: number
  entryFee: number
  prizePool: number
  thumbnailUrl: string | null
  thumbnailFocusX: number
  thumbnailFocusY: number
  thumbnailZoom: number
  isPublic: boolean
  contactEmail: string | null
  contactPhone: string | null
  matches: TournamentDetailMatch[]
  teams: TournamentDetailTeam[]
}

export async function getTournamentDetail(id: string): Promise<TournamentDetailData | null> {
  const t = await prisma.tournament.findUnique({
    where: { id },
    include: {
      teams: { orderBy: { name: "asc" } },
      matches: {
        orderBy: { date: "asc" },
        include: {
          homeTeam: { select: { id: true, name: true, shortName: true, logo: true } },
          awayTeam: { select: { id: true, name: true, shortName: true, logo: true } },
        },
      },
      _count: { select: { teams: true } },
    },
  })

  if (!t) return null

  return {
    id: t.id,
    name: t.name,
    shortName: t.shortName,
    description: t.description,
    rules: t.rules,
    sportLabel: sportLabel(t.sport),
    formatLabel: formatLabel(t.format),
    status: t.status,
    statusLabel: statusLabel(t.status),
    startDate: t.startDate.toISOString(),
    endDate: t.endDate ? t.endDate.toISOString() : null,
    venue: t.venue,
    address: t.address,
    city: t.city,
    state: t.state,
    country: t.country,
    maxTeams: t.maxTeams,
    registeredTeams: t._count.teams,
    entryFee: t.entryFee,
    prizePool: t.prizePool,
    thumbnailUrl: t.thumbnailUrl,
    thumbnailFocusX: t.thumbnailFocusX,
    thumbnailFocusY: t.thumbnailFocusY,
    thumbnailZoom: t.thumbnailZoom,
    isPublic: t.isPublic,
    contactEmail: t.contactEmail,
    contactPhone: t.contactPhone,
    matches: t.matches.map((m) => ({
      id: m.id,
      tournamentId: t.id,
      tournamentName: t.name,
      sport: t.sport,
      sportLabel: sportLabel(t.sport),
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
    })),
    teams: t.teams.map((team) => ({
      id: team.id,
      name: team.name,
      shortName: team.shortName,
      logo: team.logo,
      status: team.status,
    })),
  }
}

