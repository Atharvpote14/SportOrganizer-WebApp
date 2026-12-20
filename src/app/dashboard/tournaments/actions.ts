"use server"

import { revalidatePath } from "next/cache"
import type { Sport, TournamentFormat, TournamentStatus } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/session"
import {
  FORMAT_TO_DB,
  SPORT_TO_DB,
  STATUS_TO_DB,
  THUMBNAIL_ZOOM_MAX,
  THUMBNAIL_ZOOM_MIN,
  isValidImageUrl,
  type TournamentActionResult,
  type TournamentFormInput,
} from "@/lib/tournaments"

function parseDateOnly(value: string): Date | null {
  if (!value) return null
  const d = new Date(`${value.slice(0, 10)}T00:00:00.000Z`)
  return Number.isNaN(d.getTime()) ? null : d
}

function parseDateTime(value: string): Date | null {
  if (!value) return null
  const normalized = value.length === 16 ? `${value}:00.000Z` : value
  const d = new Date(normalized)
  return Number.isNaN(d.getTime()) ? null : d
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "tournament"
  )
}

async function uniqueSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name)
  let slug = base
  let suffix = 1
  while (true) {
    const existing = await prisma.tournament.findUnique({
      where: { slug },
      select: { id: true },
    })
    if (!existing || existing.id === excludeId) return slug
    suffix += 1
    slug = `${base}-${suffix}`
  }
}

function validateInput(input: TournamentFormInput): string | null {
  if (!input.name?.trim()) return "Tournament name is required"
  if (!input.venue?.trim()) return "Venue is required"
  if (!isValidImageUrl(input.thumbnailUrl ?? "")) {
    return "Thumbnail URL must start with http:// or https://"
  }
  if (
    !Number.isFinite(input.thumbnailFocusX) ||
    input.thumbnailFocusX < 0 ||
    input.thumbnailFocusX > 100 ||
    !Number.isFinite(input.thumbnailFocusY) ||
    input.thumbnailFocusY < 0 ||
    input.thumbnailFocusY > 100
  ) {
    return "Invalid thumbnail crop position"
  }
  if (
    !Number.isFinite(input.thumbnailZoom) ||
    input.thumbnailZoom < THUMBNAIL_ZOOM_MIN ||
    input.thumbnailZoom > THUMBNAIL_ZOOM_MAX
  ) {
    return "Thumbnail zoom must be between 100% and 300%"
  }

  const start = parseDateOnly(input.startDate)
  if (!start) return "A valid start date is required"
  const end = parseDateOnly(input.endDate)
  if (!end) return "A valid end date is required"
  if (end < start) return "End date must be after start date"

  const regStart = parseDateTime(input.registrationStart)
  if (!regStart) return "A valid registration start date is required"
  const regEnd = parseDateTime(input.registrationEnd)
  if (!regEnd) return "A valid registration end date is required"
  if (regEnd < regStart) return "Registration end must be after registration start"
  if (regStart > start) return "Registration must start before the tournament starts"

  if (!Number.isFinite(input.maxTeams) || input.maxTeams < 2) return "Minimum 2 teams required"
  if (!Number.isFinite(input.minPlayersPerTeam) || input.minPlayersPerTeam < 1) {
    return "Minimum 1 player per team required"
  }
  if (
    !Number.isFinite(input.maxPlayersPerTeam) ||
    input.maxPlayersPerTeam < input.minPlayersPerTeam
  ) {
    return "Max players must be greater than or equal to min players"
  }
  if (!Number.isFinite(input.entryFee) || input.entryFee < 0) return "Entry fee cannot be negative"
  if (!Number.isFinite(input.prizePool) || input.prizePool < 0) return "Prize pool cannot be negative"

  if (!SPORT_TO_DB[input.sport]) return "Invalid sport"
  if (!FORMAT_TO_DB[input.format]) return "Invalid format"
  if (!STATUS_TO_DB[input.status]) return "Invalid status"

  return null
}

function toData(input: TournamentFormInput) {
  return {
    name: input.name.trim(),
    shortName: input.shortName?.trim() || null,
    description: input.description?.trim() || null,
    thumbnailUrl: input.thumbnailUrl?.trim() || null,
    thumbnailFocusX: input.thumbnailFocusX,
    thumbnailFocusY: input.thumbnailFocusY,
    thumbnailZoom: input.thumbnailZoom,
    sport: SPORT_TO_DB[input.sport] as Sport,
    format: FORMAT_TO_DB[input.format] as TournamentFormat,
    status: STATUS_TO_DB[input.status] as TournamentStatus,
    startDate: parseDateOnly(input.startDate)!,
    endDate: parseDateOnly(input.endDate),
    registrationStart: parseDateTime(input.registrationStart),
    registrationEnd: parseDateTime(input.registrationEnd),
    venue: input.venue.trim(),
    address: input.address?.trim() || null,
    city: input.city?.trim() || null,
    state: input.state?.trim() || null,
    country: input.country?.trim() || null,
    maxTeams: Math.floor(input.maxTeams),
    minPlayersPerTeam: Math.floor(input.minPlayersPerTeam),
    maxPlayersPerTeam: Math.floor(input.maxPlayersPerTeam),
    entryFee: Math.max(0, Math.floor(input.entryFee)),
    prizePool: Math.max(0, Math.floor(input.prizePool)),
    rules: input.rules?.trim() || null,
    contactEmail: input.contactEmail?.trim() || null,
    contactPhone: input.contactPhone?.trim() || null,
    isPublic: Boolean(input.isPublic),
    allowWaitlist: Boolean(input.allowWaitlist),
    requireApproval: Boolean(input.requireApproval),
  }
}

function revalidateTournaments(id?: string) {
  revalidatePath("/dashboard/tournaments")
  revalidatePath("/dashboard")
  revalidatePath("/tournaments")
  revalidatePath("/")
  if (id) revalidatePath(`/tournaments/${id}`)
}

export async function createTournament(
  input: TournamentFormInput
): Promise<TournamentActionResult> {
  await requireRole("ORGANIZER", "/dashboard/tournaments/new")

  const error = validateInput(input)
  if (error) return { ok: false, error }

  try {
    const slug = await uniqueSlug(input.name)
    const tournament = await prisma.tournament.create({
      data: { ...toData(input), slug },
      select: { id: true },
    })
    revalidateTournaments()
    return { ok: true, id: tournament.id }
  } catch (err) {
    console.error("[tournaments] Create failed:", err)
    return { ok: false, error: "Could not create the tournament. Please try again." }
  }
}

export async function updateTournament(
  id: string,
  input: TournamentFormInput
): Promise<TournamentActionResult> {
  await requireRole("ORGANIZER", `/dashboard/tournaments/${id}/edit`)

  const error = validateInput(input)
  if (error) return { ok: false, error }

  try {
    const existing = await prisma.tournament.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true },
    })
    if (!existing) return { ok: false, error: "Tournament not found" }

    const slug =
      existing.name === input.name.trim() ? existing.slug : await uniqueSlug(input.name, id)

    await prisma.tournament.update({
      where: { id },
      data: { ...toData(input), slug },
    })
    revalidateTournaments()
    revalidatePath(`/dashboard/tournaments/${id}/edit`)
    return { ok: true, id }
  } catch (err) {
    console.error("[tournaments] Update failed:", err)
    return { ok: false, error: "Could not update the tournament. Please try again." }
  }
}

export async function deleteTournament(id: string): Promise<TournamentActionResult> {
  await requireRole("ADMIN", "/dashboard/tournaments")

  try {
    const existing = await prisma.tournament.findUnique({
      where: { id },
      select: { id: true },
    })
    if (!existing) return { ok: false, error: "Tournament not found" }

    await prisma.tournament.delete({ where: { id } })
    revalidateTournaments(id)
    return { ok: true, id }
  } catch (err) {
    console.error("[tournaments] Delete failed:", err)
    return { ok: false, error: "Could not delete the tournament. Please try again." }
  }
}
