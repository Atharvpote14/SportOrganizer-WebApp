import { prisma } from "@/lib/prisma"
import type { SessionUser } from "@/lib/session"
import { sportLabel, statusLabel } from "@/lib/tournaments"
import {
  DB_TO_TEAM_STATUS,
  canDeleteTeam,
  isStaffRole,
  memberRoleLabel,
  teamStatusLabel,
  type CaptainOption,
  type DashboardTeam,
  type TeamDetailData,
  type TeamEditData,
  type TeamFormInput,
  type TeamOption,
  type TeamStats,
} from "@/lib/teams"

function captainDisplayName(
  captain: { name: string | null; email: string | null } | null
): string | null {
  if (!captain) return null
  return captain.name ?? captain.email ?? null
}

export async function getTeamsForDashboard(user: SessionUser): Promise<DashboardTeam[]> {
  const teams = await prisma.team.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      shortName: true,
      logo: true,
      status: true,
      maxPlayers: true,
      captainId: true,
      createdAt: true,
      tournament: { select: { id: true, name: true, sport: true } },
      captain: { select: { name: true, email: true } },
      _count: { select: { members: true } },
    },
  })

  return teams.map((team) => ({
    id: team.id,
    name: team.name,
    shortName: team.shortName,
    logo: team.logo,
    tournamentId: team.tournament.id,
    tournamentName: team.tournament.name,
    sportLabel: sportLabel(team.tournament.sport),
    captainName: captainDisplayName(team.captain),
    status: team.status,
    statusLabel: teamStatusLabel(team.status),
    maxPlayers: team.maxPlayers,
    memberCount: team._count.members,
    canEdit: isStaffRole(user.role),
    canDelete: canDeleteTeam(user.role),
  }))
}

export async function getTeamFormOptions(): Promise<{
  tournaments: TeamOption[]
  captains: CaptainOption[]
}> {
  const [tournaments, users] = await Promise.all([
    prisma.tournament.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, sport: true, maxPlayersPerTeam: true },
    }),
    prisma.user.findMany({
      orderBy: [{ name: "asc" }, { email: "asc" }],
      select: { id: true, name: true, email: true, role: true },
    }),
  ])

  return {
    tournaments: tournaments.map((t) => ({
      id: t.id,
      name: t.name,
      sportLabel: sportLabel(t.sport),
      maxPlayersPerTeam: t.maxPlayersPerTeam,
    })),
    captains: users.map((u) => ({
      id: u.id,
      name: u.name ?? u.email,
      email: u.email,
      role: u.role,
    })),
  }
}

export async function getTeamForEdit(id: string): Promise<TeamEditData | null> {
  const team = await prisma.team.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          members: true,
          homeMatches: true,
          awayMatches: true,
        },
      },
    },
  })

  if (!team) return null

  const form: TeamFormInput = {
    name: team.name,
    shortName: team.shortName ?? "",
    tournamentId: team.tournamentId,
    captainId: team.captainId ?? "",
    status: DB_TO_TEAM_STATUS[team.status] ?? "pending",
    logoUrl: team.logo ?? "",
    maxPlayers: team.maxPlayers,
  }

  return {
    id: team.id,
    name: team.name,
    captainId: team.captainId,
    createdAt: team.createdAt.toISOString(),
    updatedAt: team.updatedAt.toISOString(),
    memberCount: team._count.members,
    matchesCount: team._count.homeMatches + team._count.awayMatches,
    form,
  }
}

async function getTeamStats(teamId: string): Promise<{ stats: TeamStats; matchesCount: number }> {
  const matches = await prisma.match.findMany({
    where: {
      status: "COMPLETED",
      OR: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
    },
    select: { homeTeamId: true, homeScore: true, awayScore: true },
  })

  let won = 0
  let drawn = 0
  let lost = 0

  for (const match of matches) {
    if (match.homeScore === null || match.awayScore === null) continue
    const isHome = match.homeTeamId === teamId
    const own = isHome ? match.homeScore : match.awayScore
    const other = isHome ? match.awayScore : match.homeScore
    if (own > other) won += 1
    else if (own < other) lost += 1
    else drawn += 1
  }

  return {
    stats: { played: won + drawn + lost, won, drawn, lost },
    matchesCount: matches.length,
  }
}

export async function getTeamDetail(id: string, viewer: SessionUser): Promise<TeamDetailData | null> {
  const team = await prisma.team.findUnique({
    where: { id },
    include: {
      tournament: { select: { id: true, name: true, sport: true, status: true } },
      captain: { select: { id: true, name: true, email: true } },
      members: {
        orderBy: [{ joinedAt: "asc" }],
        include: { user: { select: { id: true, name: true, email: true, image: true } } },
      },
    },
  })

  if (!team) return null

  const [{ stats, matchesCount }] = await Promise.all([getTeamStats(team.id)])
  const canManage = isStaffRole(viewer.role)

  return {
    id: team.id,
    name: team.name,
    shortName: team.shortName,
    logo: team.logo,
    status: team.status,
    statusLabel: teamStatusLabel(team.status),
    maxPlayers: team.maxPlayers,
    tournamentId: team.tournament.id,
    tournamentName: team.tournament.name,
    tournamentStatusLabel: statusLabel(team.tournament.status),
    sportLabel: sportLabel(team.tournament.sport),
    captainId: team.captainId,
    captainName: captainDisplayName(team.captain),
    captainEmail: team.captain?.email ?? null,
    createdAt: team.createdAt.toISOString(),
    updatedAt: team.updatedAt.toISOString(),
    matchesCount,
    members: team.members.map((m) => ({
      id: m.id,
      userId: m.userId,
      name: m.user.name ?? m.user.email,
      email: m.user.email,
      image: m.user.image,
      role: m.role,
      roleLabel: memberRoleLabel(m.role),
      joinedAt: m.joinedAt.toISOString(),
    })),
    stats,
    canEdit: canManage,
    canDelete: canDeleteTeam(viewer.role),
    canManageMembers: canManage,
  }
}
