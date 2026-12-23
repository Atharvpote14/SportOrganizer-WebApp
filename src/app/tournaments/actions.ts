"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/session"
import { advanceCricketOvers, scoreEventPopup } from "@/lib/matches"

export type TournamentActionState = { ok: true } | { ok: false; error: string }

const ALLOWED_MATCH_STATUS = ["SCHEDULED", "LIVE", "COMPLETED", "POSTPONED", "CANCELLED"] as const
type AllowedMatchStatus = (typeof ALLOWED_MATCH_STATUS)[number]

function revalidateTournament(id: string) {
  revalidatePath(`/tournaments/${id}`)
  revalidatePath(`/tournaments/${id}/live`)
  revalidatePath("/tournaments")
  revalidatePath("/dashboard/tournaments")
  revalidatePath("/dashboard/matches")
  revalidatePath("/matches")
  revalidatePath("/")
}

export type ScoreEventState =
  | {
      ok: true
      homeScore: number | null
      awayScore: number | null
      homeScoreDetail: string | null
      awayScoreDetail: string | null
      status: string
    }
  | { ok: false; error: string }

/**
 * One tap on a score button. The server adds the points, moves the overs on (cricket),
 * marks the match Live, and stores the popup text for live viewers. No save button needed.
 */
export async function recordScoreEvent(input: {
  matchId: string
  side: "home" | "away"
  points: number
}): Promise<ScoreEventState> {
  await requireRole("ORGANIZER", "/")

  if (input.side !== "home" && input.side !== "away") {
    return { ok: false, error: "Invalid team" }
  }
  if (!Number.isInteger(input.points) || input.points < 0 || input.points > 10) {
    return { ok: false, error: "Invalid score button" }
  }

  const match = await prisma.match.findUnique({
    where: { id: input.matchId },
    select: {
      id: true,
      tournamentId: true,
      status: true,
      homeScore: true,
      awayScore: true,
      homeScoreDetail: true,
      awayScoreDetail: true,
      tournament: { select: { sport: true, status: true } },
    },
  })
  if (!match) return { ok: false, error: "Match not found" }
  if (match.tournament.status === "COMPLETED" || match.tournament.status === "CANCELLED") {
    return { ok: false, error: "This tournament is closed. Reopen it to add scores." }
  }
  if (match.status === "CANCELLED") {
    return { ok: false, error: "This match is cancelled. Change the status first." }
  }

  const sport = match.tournament.sport
  const isCricket = sport === "CRICKET"
  const homeScore = (match.homeScore ?? 0) + (input.side === "home" ? input.points : 0)
  const awayScore = (match.awayScore ?? 0) + (input.side === "away" ? input.points : 0)
  const homeScoreDetail =
    input.side === "home" && isCricket
      ? advanceCricketOvers(match.homeScoreDetail)
      : match.homeScoreDetail
  const awayScoreDetail =
    input.side === "away" && isCricket
      ? advanceCricketOvers(match.awayScoreDetail)
      : match.awayScoreDetail
  const status =
    match.status === "SCHEDULED" || match.status === "POSTPONED" ? "LIVE" : match.status

  try {
    await prisma.match.update({
      where: { id: match.id },
      data: {
        homeScore,
        awayScore,
        homeScoreDetail,
        awayScoreDetail,
        status,
        lastEventText: scoreEventPopup(sport, input.points),
        lastEventAt: new Date(),
      },
    })
    revalidateTournament(match.tournamentId)
    revalidatePath(`/matches/${match.id}`)
    return { ok: true, homeScore, awayScore, homeScoreDetail, awayScoreDetail, status }
  } catch (err) {
    console.error("[tournaments] Score event failed:", err)
    return { ok: false, error: "Could not update the score. Please try again." }
  }
}

/** Auto-save for the status and result lines. No save button needed. */
export async function updateMatchDetails(input: {
  matchId: string
  status?: string
  resultText?: string
  resultInfo?: string
}): Promise<TournamentActionState> {
  await requireRole("ORGANIZER", "/")

  const match = await prisma.match.findUnique({
    where: { id: input.matchId },
    select: {
      id: true,
      tournamentId: true,
      homeScore: true,
      awayScore: true,
      tournament: { select: { status: true } },
    },
  })
  if (!match) return { ok: false, error: "Match not found" }
  if (match.tournament.status === "COMPLETED" || match.tournament.status === "CANCELLED") {
    return { ok: false, error: "This tournament is closed. Reopen it to add scores." }
  }

  const data: { status?: AllowedMatchStatus; resultText?: string | null; resultInfo?: string | null } =
    {}

  if (input.status !== undefined) {
    if (!ALLOWED_MATCH_STATUS.includes(input.status as AllowedMatchStatus)) {
      return { ok: false, error: "Invalid match status" }
    }
    const status = input.status as AllowedMatchStatus
    if (
      (status === "LIVE" || status === "COMPLETED") &&
      (match.homeScore === null || match.awayScore === null)
    ) {
      return { ok: false, error: "Add a score first. Then you can set the status." }
    }
    data.status = status
  }
  if (input.resultText !== undefined) {
    const text = input.resultText.trim()
    if (text.length > 160) return { ok: false, error: "Result line must be 160 characters or less" }
    data.resultText = text ? text : null
  }
  if (input.resultInfo !== undefined) {
    const text = input.resultInfo.trim()
    if (text.length > 160) {
      return { ok: false, error: "Match info line must be 160 characters or less" }
    }
    data.resultInfo = text ? text : null
  }
  if (Object.keys(data).length === 0) return { ok: true }

  try {
    await prisma.match.update({ where: { id: match.id }, data })
    revalidateTournament(match.tournamentId)
    revalidatePath(`/matches/${match.id}`)
    return { ok: true }
  } catch (err) {
    console.error("[tournaments] Match details update failed:", err)
    return { ok: false, error: "Could not save. Please try again." }
  }
}

/**
 * End or reopen a tournament from the Live Score page. Ending marks live matches
 * Completed, so the scoreboard stops and score buttons lock until a reopen.
 */
export async function setTournamentStatus(input: {
  tournamentId: string
  status: "COMPLETED" | "IN_PROGRESS"
}): Promise<TournamentActionState> {
  await requireRole("ORGANIZER", `/tournaments/${input.tournamentId}/live`)

  if (input.status !== "COMPLETED" && input.status !== "IN_PROGRESS") {
    return { ok: false, error: "Invalid tournament status" }
  }

  const tournament = await prisma.tournament.findUnique({
    where: { id: input.tournamentId },
    select: { id: true },
  })
  if (!tournament) return { ok: false, error: "Tournament not found" }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.tournament.update({
        where: { id: tournament.id },
        data: { status: input.status },
      })
      if (input.status === "COMPLETED") {
        await tx.match.updateMany({
          where: { tournamentId: tournament.id, status: "LIVE" },
          data: { status: "COMPLETED" },
        })
      }
    })
    revalidateTournament(tournament.id)
    revalidatePath("/dashboard")
    revalidatePath(`/matches`)
    return { ok: true }
  } catch (err) {
    console.error("[tournaments] Tournament status update failed:", err)
    return { ok: false, error: "Could not update the tournament. Please try again." }
  }
}

export async function createMatch(input: {
  tournamentId: string
  homeTeamId: string
  awayTeamId: string
  date: string
  venue: string
  round: string
}): Promise<TournamentActionState> {
  await requireRole("ORGANIZER", `/tournaments/${input.tournamentId}`)

  const tournament = await prisma.tournament.findUnique({
    where: { id: input.tournamentId },
    select: { id: true },
  })
  if (!tournament) return { ok: false, error: "Tournament not found" }

  if (!input.homeTeamId || !input.awayTeamId) {
    return { ok: false, error: "Select both teams" }
  }
  if (input.homeTeamId === input.awayTeamId) {
    return { ok: false, error: "Choose two different teams" }
  }

  const teams = await prisma.team.findMany({
    where: {
      id: { in: [input.homeTeamId, input.awayTeamId] },
      tournamentId: tournament.id,
    },
    select: { id: true },
  })
  if (teams.length !== 2) {
    return { ok: false, error: "Both teams must belong to this tournament" }
  }

  const rawDate = input.date?.trim() ?? ""
  if (!rawDate) return { ok: false, error: "Enter a valid match date and time" }
  // datetime-local has no time zone. Treat it as India time (IST), same as the display.
  const date = rawDate.length === 16 ? new Date(`${rawDate}:00+05:30`) : new Date(rawDate)
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: "Enter a valid match date and time" }
  }

  try {
    await prisma.match.create({
      data: {
        tournamentId: tournament.id,
        homeTeamId: input.homeTeamId,
        awayTeamId: input.awayTeamId,
        date,
        venue: input.venue?.trim() || null,
        round: input.round?.trim() || null,
        status: "SCHEDULED",
      },
    })
    revalidateTournament(tournament.id)
    return { ok: true }
  } catch (err) {
    console.error("[tournaments] Match create failed:", err)
    return { ok: false, error: "Could not add the match. Please try again." }
  }
}

export async function addTournamentTeam(input: {
  tournamentId: string
  name: string
  shortName: string
}): Promise<TournamentActionState> {
  await requireRole("ORGANIZER", `/tournaments/${input.tournamentId}`)

  const name = input.name?.trim() ?? ""
  if (!name) return { ok: false, error: "Team name is required" }
  if (name.length > 80) return { ok: false, error: "Team name is too long" }

  const tournament = await prisma.tournament.findUnique({
    where: { id: input.tournamentId },
    include: { _count: { select: { teams: true } } },
  })
  if (!tournament) return { ok: false, error: "Tournament not found" }
  if (tournament._count.teams >= tournament.maxTeams) {
    return { ok: false, error: `This tournament allows up to ${tournament.maxTeams} teams` }
  }

  const existing = await prisma.team.findFirst({
    where: {
      tournamentId: tournament.id,
      name: { equals: name, mode: "insensitive" },
    },
    select: { id: true },
  })
  if (existing) {
    return { ok: false, error: "A team with this name already exists in this tournament" }
  }

  try {
    await prisma.team.create({
      data: {
        name,
        shortName: input.shortName?.trim().slice(0, 12) || null,
        tournamentId: tournament.id,
        status: "APPROVED",
      },
    })
    revalidateTournament(tournament.id)
    return { ok: true }
  } catch (err) {
    console.error("[tournaments] Team add failed:", err)
    return { ok: false, error: "Could not add the team. Please try again." }
  }
}
