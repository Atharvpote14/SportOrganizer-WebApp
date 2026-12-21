"use server"

import { revalidatePath } from "next/cache"
import type { MemberRole, TeamStatus } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/session"
import { isValidImageUrl } from "@/lib/tournaments"
import {
  MEMBER_ROLE_TO_DB,
  TEAM_STATUS_TO_DB,
  type TeamActionResult,
  type TeamFormInput,
  type TeamSimpleResult,
} from "@/lib/teams"

const MAX_NAME_LENGTH = 80
const MAX_SHORT_NAME_LENGTH = 12
const MAX_PLAYERS_LIMIT = 100

function validateTeamInput(input: TeamFormInput): string | null {
  const name = input.name?.trim() ?? ""
  if (!name) return "Team name is required"
  if (name.length > MAX_NAME_LENGTH) return "Team name is too long"
  if (!input.tournamentId) return "Tournament is required"
  if ((input.shortName ?? "").trim().length > MAX_SHORT_NAME_LENGTH) {
    return `Short name must be ${MAX_SHORT_NAME_LENGTH} characters or less`
  }
  if (!isValidImageUrl(input.logoUrl ?? "")) {
    return "Logo URL must start with http:// or https://"
  }
  if (!Number.isFinite(input.maxPlayers) || input.maxPlayers < 1) {
    return "Maximum players must be at least 1"
  }
  if (input.maxPlayers > MAX_PLAYERS_LIMIT) {
    return `Maximum players cannot be more than ${MAX_PLAYERS_LIMIT}`
  }
  if (!TEAM_STATUS_TO_DB[input.status]) return "Invalid team status"
  return null
}

function revalidateTeams(id?: string, tournamentId?: string) {
  revalidatePath("/dashboard/teams")
  revalidatePath("/dashboard")
  revalidatePath("/tournaments")
  if (id) revalidatePath(`/dashboard/teams/${id}`)
  if (tournamentId) revalidatePath(`/tournaments/${tournamentId}`)
}

function isUniqueViolation(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: string }).code === "P2002"
}

export async function createTeam(input: TeamFormInput): Promise<TeamActionResult> {
  const { user } = await requireRole("ORGANIZER", "/dashboard/teams/new")

  const error = validateTeamInput(input)
  if (error) return { ok: false, error }

  const name = input.name.trim()
  const shortName = input.shortName?.trim() || null
  const status = TEAM_STATUS_TO_DB[input.status] as TeamStatus

  try {
    const tournament = await prisma.tournament.findUnique({
      where: { id: input.tournamentId },
      select: {
        id: true,
        maxTeams: true,
        maxPlayersPerTeam: true,
        _count: { select: { teams: true } },
      },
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

    if (input.maxPlayers > tournament.maxPlayersPerTeam) {
      return {
        ok: false,
        error: `This tournament allows up to ${tournament.maxPlayersPerTeam} players per team`,
      }
    }

    // Only organizers and admins can create teams; the captain defaults to the creator.
    const captainId = input.captainId || user.id
    const captain = await prisma.user.findUnique({
      where: { id: captainId },
      select: { id: true },
    })
    if (!captain) return { ok: false, error: "Captain not found" }

    const team = await prisma.team.create({
      data: {
        name,
        shortName,
        logo: input.logoUrl?.trim() || null,
        tournamentId: tournament.id,
        captainId: captain.id,
        status,
        maxPlayers: Math.floor(input.maxPlayers),
        members: {
          create: { userId: captain.id, role: "CAPTAIN" },
        },
      },
      select: { id: true },
    })

    revalidateTeams(team.id, tournament.id)
    return { ok: true, id: team.id }
  } catch (err) {
    console.error("[teams] Create failed:", err)
    return { ok: false, error: "Could not create the team. Please try again." }
  }
}

export async function updateTeam(id: string, input: TeamFormInput): Promise<TeamActionResult> {
  await requireRole("ORGANIZER", `/dashboard/teams/${id}/edit`)

  const error = validateTeamInput(input)
  if (error) return { ok: false, error }

  try {
    const existing = await prisma.team.findUnique({
      where: { id },
      select: {
        id: true,
        captainId: true,
        status: true,
        tournamentId: true,
        _count: { select: { members: true } },
      },
    })
    if (!existing) return { ok: false, error: "Team not found" }

    const name = input.name.trim()
    const shortName = input.shortName?.trim() || null

    if (input.maxPlayers < existing._count.members) {
      return {
        ok: false,
        error: `Maximum players cannot be lower than the current member count (${existing._count.members})`,
      }
    }

    const tournament = await prisma.tournament.findUnique({
      where: { id: input.tournamentId },
      select: {
        id: true,
        maxTeams: true,
        maxPlayersPerTeam: true,
        _count: { select: { teams: true } },
      },
    })
    if (!tournament) return { ok: false, error: "Tournament not found" }

    const tournamentChanged = tournament.id !== existing.tournamentId
    if (tournamentChanged && tournament._count.teams >= tournament.maxTeams) {
      return { ok: false, error: `This tournament allows up to ${tournament.maxTeams} teams` }
    }
    if (input.maxPlayers > tournament.maxPlayersPerTeam) {
      return {
        ok: false,
        error: `This tournament allows up to ${tournament.maxPlayersPerTeam} players per team`,
      }
    }

    const duplicate = await prisma.team.findFirst({
      where: {
        tournamentId: tournament.id,
        name: { equals: name, mode: "insensitive" },
        id: { not: id },
      },
      select: { id: true },
    })
    if (duplicate) {
      return { ok: false, error: "A team with this name already exists in this tournament" }
    }

    const status = TEAM_STATUS_TO_DB[input.status] as TeamStatus
    let captainId = existing.captainId

    if (input.captainId) {
      const captain = await prisma.user.findUnique({
        where: { id: input.captainId },
        select: { id: true },
      })
      if (!captain) return { ok: false, error: "Captain not found" }
      captainId = captain.id
    }

    const captainChanged = captainId !== existing.captainId

    await prisma.$transaction(async (tx) => {
      await tx.team.update({
        where: { id },
        data: {
          name,
          shortName,
          logo: input.logoUrl?.trim() || null,
          tournamentId: tournament.id,
          status,
          maxPlayers: Math.floor(input.maxPlayers),
          captainId,
        },
      })

      if (captainChanged && captainId) {
        if (existing.captainId) {
          await tx.teamMember.updateMany({
            where: { teamId: id, userId: existing.captainId },
            data: { role: "PLAYER" },
          })
        }
        await tx.teamMember.upsert({
          where: { teamId_userId: { teamId: id, userId: captainId } },
          create: { teamId: id, userId: captainId, role: "CAPTAIN" },
          update: { role: "CAPTAIN" },
        })
      }
    })

    revalidateTeams(id, tournament.id)
    if (existing.tournamentId !== tournament.id) {
      revalidatePath(`/tournaments/${existing.tournamentId}`)
    }
    revalidatePath(`/dashboard/teams/${id}/edit`)
    return { ok: true, id }
  } catch (err) {
    console.error("[teams] Update failed:", err)
    return { ok: false, error: "Could not update the team. Please try again." }
  }
}

export async function deleteTeam(id: string): Promise<TeamActionResult> {
  await requireRole("ADMIN", "/dashboard/teams")

  try {
    const existing = await prisma.team.findUnique({
      where: { id },
      select: { id: true, tournamentId: true },
    })
    if (!existing) return { ok: false, error: "Team not found" }

    await prisma.team.delete({ where: { id } })
    revalidateTeams(undefined, existing.tournamentId)
    return { ok: true, id }
  } catch (err) {
    console.error("[teams] Delete failed:", err)
    return { ok: false, error: "Could not delete the team. Please try again." }
  }
}

export async function addTeamMember(
  teamId: string,
  input: { email: string; role: string }
): Promise<TeamSimpleResult> {
  await requireRole("ORGANIZER", `/dashboard/teams/${teamId}`)

  const email = input.email?.trim().toLowerCase() ?? ""
  if (!email) return { ok: false, error: "Email is required" }

  const roleDb = MEMBER_ROLE_TO_DB[input.role] as MemberRole | undefined
  if (!roleDb) return { ok: false, error: "Invalid member role" }

  try {
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: {
        id: true,
        captainId: true,
        maxPlayers: true,
        tournamentId: true,
        _count: { select: { members: true } },
      },
    })
    if (!team) return { ok: false, error: "Team not found" }

    if (team._count.members >= team.maxPlayers) {
      return {
        ok: false,
        error: `This team already has the maximum number of members (${team.maxPlayers})`,
      }
    }

    const member = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
      select: { id: true },
    })
    if (!member) {
      return { ok: false, error: "No registered user found with this email" }
    }

    const existing = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId: member.id } },
      select: { id: true },
    })
    if (existing) {
      return { ok: false, error: "This user is already a member of the team" }
    }

    await prisma.teamMember.create({
      data: { teamId, userId: member.id, role: roleDb },
    })

    revalidateTeams(teamId, team.tournamentId)
    return { ok: true }
  } catch (err) {
    if (isUniqueViolation(err)) {
      return { ok: false, error: "This user is already a member of the team" }
    }
    console.error("[teams] Add member failed:", err)
    return { ok: false, error: "Could not add the member. Please try again." }
  }
}

export async function removeTeamMember(teamId: string, memberId: string): Promise<TeamSimpleResult> {
  await requireRole("ORGANIZER", `/dashboard/teams/${teamId}`)

  try {
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true, captainId: true, tournamentId: true },
    })
    if (!team) return { ok: false, error: "Team not found" }

    const member = await prisma.teamMember.findUnique({
      where: { id: memberId },
      select: { id: true, teamId: true, userId: true, role: true },
    })
    if (!member || member.teamId !== teamId) {
      return { ok: false, error: "Team member not found" }
    }
    if (member.role === "CAPTAIN" || member.userId === team.captainId) {
      return { ok: false, error: "The team captain cannot be removed. Change the captain first." }
    }

    await prisma.teamMember.delete({ where: { id: memberId } })
    revalidateTeams(teamId, team.tournamentId)
    return { ok: true }
  } catch (err) {
    console.error("[teams] Remove member failed:", err)
    return { ok: false, error: "Could not remove the member. Please try again." }
  }
}
