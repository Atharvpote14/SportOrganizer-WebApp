"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/session"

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

function isValidScore(value: number | null): boolean {
  return value === null || (Number.isInteger(value) && value >= 0 && value <= 100000)
}

export async function updateMatchScore(input: {
  matchId: string
  homeScore: number | null
  awayScore: number | null
  status: string
}): Promise<TournamentActionState> {
  await requireRole("ORGANIZER", "/")

  const match = await prisma.match.findUnique({
    where: { id: input.matchId },
    select: { id: true, tournamentId: true },
  })
  if (!match) return { ok: false, error: "Match not found" }

  if (!ALLOWED_MATCH_STATUS.includes(input.status as AllowedMatchStatus)) {
    return { ok: false, error: "Invalid match status" }
  }
  const status = input.status as AllowedMatchStatus

  if (!isValidScore(input.homeScore) || !isValidScore(input.awayScore)) {
    return { ok: false, error: "Scores must be whole numbers of 0 or more" }
  }
  if (status === "LIVE" || status === "COMPLETED") {
    if (input.homeScore === null || input.awayScore === null) {
      return { ok: false, error: "Enter both scores for a live or completed match" }
    }
  }

  try {
    await prisma.match.update({
      where: { id: match.id },
      data: {
        homeScore: input.homeScore,
        awayScore: input.awayScore,
        status,
      },
    })
    revalidateTournament(match.tournamentId)
    revalidatePath(`/matches/${match.id}`)
    return { ok: true }
  } catch (err) {
    console.error("[tournaments] Score update failed:", err)
    return { ok: false, error: "Could not save the score. Please try again." }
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
