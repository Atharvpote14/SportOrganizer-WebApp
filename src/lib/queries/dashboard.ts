import { prisma } from "@/lib/prisma"
import { serialize } from "@/lib/data"
import type { SessionUser } from "@/lib/session"

export interface DashboardData {
  user: SessionUser
  stats: {
    myTournaments: number
    activeMatches: number
    myTeams: number
    myRegistrations: number
    pendingRegistrations: number
  }
  upcomingMatches: Array<{
    id: string
    homeTeam: string
    awayTeam: string
    date: string
    venue: string | null
    status: string
    round: string | null
  }>
  recentAnnouncements: Array<{
    id: string
    title: string
    date: string
    priority: string
    type: string
  }>
  tournaments: Array<{
    id: string
    name: string
    sport: string
    status: string
    startDate: string
    endDate: string | null
    venue: string | null
    maxTeams: number
  }>
}

export interface SuperAdminDashboardData {
  user: SessionUser
  stats: {
    users: number
    tournaments: number
    teams: number
    matches: number
    registrations: number
    pendingRegistrations: number
    announcements: number
  }
  roleCounts: Array<{ role: string; count: number }>
  recentUsers: Array<{
    id: string
    name: string | null
    email: string
    role: string
    createdAt: string
  }>
  recentTournaments: Array<{
    id: string
    name: string
    sport: string
    status: string
    startDate: string
    venue: string | null
    maxTeams: number
    teamsCount: number
  }>
  recentAnnouncements: Array<{
    id: string
    title: string
    date: string
    priority: string
    type: string
  }>
}

export async function getSuperAdminDashboardData(user: SessionUser): Promise<SuperAdminDashboardData> {
  const [
    users,
    tournaments,
    teams,
    matches,
    registrations,
    pendingRegistrations,
    announcements,
    roleGroups,
    recentUsers,
    recentTournaments,
    recentAnnouncements,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.tournament.count(),
    prisma.team.count(),
    prisma.match.count(),
    prisma.registration.count(),
    prisma.registration.count({ where: { status: "PENDING" } }),
    prisma.announcement.count(),
    prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.tournament.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        sport: true,
        status: true,
        startDate: true,
        venue: true,
        maxTeams: true,
        _count: { select: { teams: true } },
      },
    }),
    prisma.announcement.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, createdAt: true, priority: true, type: true },
    }),
  ])

  return {
    user,
    stats: {
      users,
      tournaments,
      teams,
      matches,
      registrations,
      pendingRegistrations,
      announcements,
    },
    roleCounts: roleGroups.map((group) => ({ role: group.role, count: group._count._all })),
    recentUsers: serialize(
      recentUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt.toISOString(),
      }))
    ),
    recentTournaments: serialize(
      recentTournaments.map((t) => ({
        id: t.id,
        name: t.name,
        sport: t.sport,
        status: t.status,
        startDate: t.startDate.toISOString(),
        venue: t.venue,
        maxTeams: t.maxTeams,
        teamsCount: t._count.teams,
      }))
    ),
    recentAnnouncements: serialize(
      recentAnnouncements.map((a) => ({
        id: a.id,
        title: a.title,
        date: a.createdAt.toISOString(),
        priority: a.priority,
        type: a.type,
      }))
    ),
  }
}

export async function getDashboardData(user: SessionUser): Promise<DashboardData> {
  const userId = user.id
  const role = user.role
  const isOrganizerPlus = ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(role)

  // Teams and registrations the user belongs to (via teamMember / registration.captainId)
  const [myTeams, myRegistrations] = await Promise.all([
    prisma.teamMember.findMany({
      where: { userId },
      include: { team: true },
      take: 5,
    }),
    prisma.registration.findMany({
      where: { captainId: userId },
      include: { tournament: true },
      take: 5,
    }),
  ])

  const teamIds = myTeams.map((tm) => tm.teamId)
  const tournamentIds = myRegistrations.map((r) => r.tournamentId)

  const [matches, announcements, activeMatches, pendingRegistrations, myTournamentCount, tournamentList] = await Promise.all([
    // Matches the user's teams are playing in
    prisma.match.findMany({
      where: {
        status: { in: ["SCHEDULED", "LIVE"] },
        OR: [
          { homeTeamId: { in: teamIds } },
          { awayTeamId: { in: teamIds } },
        ],
      },
      include: { homeTeam: true, awayTeam: true },
      orderBy: { date: "asc" },
      take: 5,
    }),
    // Announcements relevant to the user (organizers see all; students see own tournaments + all)
    prisma.announcement.findMany({
      where: isOrganizerPlus
        ? { status: "PUBLISHED", publishAt: { lte: new Date() } }
        : {
            status: "PUBLISHED",
            isPublic: true,
            publishAt: { lte: new Date() },
            OR: [
              { tournamentId: { in: tournamentIds } },
              { targetAudience: "ALL" },
            ],
          },
      include: { author: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.match.count({
      where: isOrganizerPlus
        ? { status: { in: ["SCHEDULED", "LIVE"] } }
        : {
            status: { in: ["SCHEDULED", "LIVE"] },
            OR: [
              { homeTeamId: { in: teamIds } },
              { awayTeamId: { in: teamIds } },
            ],
          },
    }),
    prisma.registration.count({
      where: isOrganizerPlus ? { status: "PENDING" } : { captainId: userId, status: "PENDING" },
    }),
    prisma.tournament.count({
      where: isOrganizerPlus ? {} : { registrations: { some: { captainId: userId } } },
    }),
    prisma.tournament.findMany({
      where: { isPublic: true },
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
      },
    }),
  ])

  return {
    user,
    stats: {
      myTournaments: myTournamentCount,
      activeMatches,
      myTeams: myTeams.length,
      myRegistrations: myRegistrations.length,
      pendingRegistrations,
    },
    upcomingMatches: serialize(
      matches.map((m) => ({
        id: m.id,
        homeTeam: m.homeTeam.name,
        awayTeam: m.awayTeam.name,
        date: m.date.toISOString(),
        venue: m.venue,
        status: m.status,
        round: m.round,
      }))
    ),
    recentAnnouncements: serialize(
      announcements.map((a) => ({
        id: a.id,
        title: a.title,
        date: a.createdAt.toISOString(),
        priority: a.priority,
        type: a.type,
      }))
    ),
    tournaments: serialize(
      tournamentList.map((t) => ({
        id: t.id,
        name: t.name,
        sport: t.sport,
        status: t.status,
        startDate: t.startDate.toISOString(),
        endDate: t.endDate ? t.endDate.toISOString() : null,
        venue: t.venue,
        maxTeams: t.maxTeams,
      }))
    ),
  }
}