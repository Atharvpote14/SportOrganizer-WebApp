"use server"

import { revalidatePath } from "next/cache"
import type { MatchStatus } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/session"
import {
  MATCH_STATUS_VALUES,
  parseIstDateTimeInput,
  type MatchActionResult,
  type MatchFormInput,
} from "@/lib/matches"

function isValidScore(value: number | null): boolean {
  return value === null || (Number.isInteger(value) && value >= 0 && value <= 100000)
}

function validateInput(input: MatchFormInput): string | null {
  if (!input.tournamentId) return "Tournament is required"
  if (!input.homeTeamId || !input.awayTeamId) return "Select both teams"
  if (input.homeTeamId === input.awayTeamId) return "Choose two different teams"

  const date = parseIstDateTimeInput(input.date)
  if (!date) return "Enter a valid match date and time"

  if (!MATCH_STATUS_VALUES.includes(input.status)) return "Invalid match status"

  if (!isValidScore(input.homeScore) || !isValidScore(input.awayScore)) {
    return "Scores must be whole numbers of 0 or more"
  }
  if (input.status === "LIVE" || input.status === "COMPLETED") {
    if (input.homeScore === null || input.awayScore === null) {
      return "Enter both scores for a live or completed match"
    }
  }
  if ((input.homeScoreDetail ?? "").trim().length > 24) return "Home score detail must be 24 characters or less"
  if ((input.awayScoreDetail ?? "").trim().length > 24) return "Away score detail must be 24 characters or less"
  if ((input.resultText ?? "").trim().length > 160) return "Result line must be 160 characters or less"
  if ((input.resultInfo ?? "").trim().length > 160) return "Match info line must be 160 characters or less"
  if ((input.venue ?? "").trim().length > 120) return "Venue is too long"
  if ((input.round ?? "").trim().length > 60) return "Round is too long"
  if ((input.notes ?? "").trim().length > 1000) return "Notes are too long"

  return null
}

function revalidateMatches(matchId?: string, tournamentIds?: Array<string | null | undefined>) {
  revalidatePath("/dashboard/matches")
  revalidatePath("/dashboard")
  revalidatePath("/tournaments")
  revalidatePath("/matches")
  revalidatePath("/")
  if (matchId) revalidatePath(`/matches/${matchId}`)
  for (const id of tournamentIds ?? []) {
    if (id) {
      revalidatePath(`/tournaments/${id}`)
      revalidatePath(`/tournaments/${id}/live`)
    }
  }
}

async function validateTeams(tournamentId: string, homeTeamId: string, awayTeamId: string) {
  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    select: { id: true },
  })
  if (!tournament) return "Tournament not found"

  const teams = await prisma.team.findMany({
    where: { id: { in: [homeTeamId, awayTeamId] }, tournamentId: tournament.id },
    select: { id: true },
  })
  if (teams.length !== 2) return "Both teams must belong to this tournament"
  return null
}

function toData(input: MatchFormInput) {
  return {
    tournamentId: input.tournamentId,
    homeTeamId: input.homeTeamId,
    awayTeamId: input.awayTeamId,
    date: parseIstDateTimeInput(input.date)!,
    venue: input.venue?.trim() || null,
    round: input.round?.trim() || null,
    status: input.status as MatchStatus,
    homeScore: input.homeScore,
    awayScore: input.awayScore,
    homeScoreDetail: input.homeScoreDetail?.trim() || null,
    awayScoreDetail: input.awayScoreDetail?.trim() || null,
    resultText: input.resultText?.trim() || null,
    resultInfo: input.resultInfo?.trim() || null,
    notes: input.notes?.trim() || null,
  }
}

export async function createDashboardMatch(input: MatchFormInput): Promise<MatchActionResult> {
  await requireRole("ORGANIZER", "/dashboard/matches/new")

  const error = validateInput(input)
  if (error) return { ok: false, error }

  const teamError = await validateTeams(input.tournamentId, input.homeTeamId, input.awayTeamId)
  if (teamError) return { ok: false, error: teamError }

  try {
    const match = await prisma.match.create({
      data: toData(input),
      select: { id: true },
    })
    revalidateMatches(match.id, [input.tournamentId])
    return { ok: true, id: match.id }
  } catch (err) {
    console.error("[matches] Create failed:", err)
    return { ok: false, error: "Could not create the match. Please try again." }
  }
}

export async function updateDashboardMatch(
  id: string,
  input: MatchFormInput
): Promise<MatchActionResult> {
  await requireRole("ORGANIZER", `/dashboard/matches/${id}/edit`)

  const error = validateInput(input)
  if (error) return { ok: false, error }

  try {
    const existing = await prisma.match.findUnique({
      where: { id },
      select: { id: true, tournamentId: true },
    })
    if (!existing) return { ok: false, error: "Match not found" }

    const teamError = await validateTeams(input.tournamentId, input.homeTeamId, input.awayTeamId)
    if (teamError) return { ok: false, error: teamError }

    await prisma.match.update({
      where: { id },
      data: toData(input),
    })
    revalidateMatches(id, [existing.tournamentId, input.tournamentId])
    revalidatePath(`/dashboard/matches/${id}/edit`)
    return { ok: true, id }
  } catch (err) {
    console.error("[matches] Update failed:", err)
    return { ok: false, error: "Could not update the match. Please try again." }
  }
}

export async function deleteDashboardMatch(id: string): Promise<MatchActionResult> {
  await requireRole("ADMIN", "/dashboard/matches")

  try {
    const existing = await prisma.match.findUnique({
      where: { id },
      select: { id: true, tournamentId: true },
    })
    if (!existing) return { ok: false, error: "Match not found" }

    await prisma.match.delete({ where: { id } })
    revalidateMatches(undefined, [existing.tournamentId])
    return { ok: true, id }
  } catch (err) {
    console.error("[matches] Delete failed:", err)
    return { ok: false, error: "Could not delete the match. Please try again." }
  }
}
