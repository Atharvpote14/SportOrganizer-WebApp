"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireSession } from "@/lib/session"

export type SaveResult = { ok: true } | { ok: false; error: string }

function clean(value: unknown, max = 2000): string {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, max)
}

async function getCurrentUser() {
  const { user } = await requireSession("/dashboard/profile")
  if (!user.email) throw new Error("Missing email")
  return prisma.user.upsert({
    where: { email: user.email },
    update: {},
    create: {
      email: user.email,
      name: user.name ?? user.email.split("@")[0],
      image: user.image ?? null,
      emailVerified: new Date(),
      role: user.role,
    },
  })
}

export async function saveProfile(input: {
  name: string
  phone: string
  dateOfBirth: string
  address: string
  bio: string
  emergencyContact: string
  medicalInfo: string
}): Promise<SaveResult> {
  const name = clean(input.name, 100)
  if (!name) return { ok: false, error: "Name is required" }

  const phone = clean(input.phone, 30)
  if (phone && !/^[+]?[0-9\s\-().]{7,20}$/.test(phone)) {
    return { ok: false, error: "Enter a valid phone number" }
  }

  const dateOfBirth = clean(input.dateOfBirth, 10)
  if (dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
    return { ok: false, error: "Enter a valid date of birth" }
  }

  try {
    const dbUser = await getCurrentUser()
    await prisma.user.update({
      where: { id: dbUser.id },
      data: {
        name,
        phone: phone || null,
        dateOfBirth: dateOfBirth || null,
        address: clean(input.address, 500) || null,
        bio: clean(input.bio, 1000) || null,
        emergencyContact: clean(input.emergencyContact, 200) || null,
        medicalInfo: clean(input.medicalInfo, 1000) || null,
      },
    })
    revalidatePath("/dashboard/profile")
    revalidatePath("/dashboard")
    return { ok: true }
  } catch {
    return { ok: false, error: "Could not save profile. Please try again." }
  }
}

export async function saveSports(input: {
  sport: string
  position: string
  jerseyNumber: string
  experience: string
}): Promise<SaveResult> {
  try {
    const dbUser = await getCurrentUser()
    await prisma.user.update({
      where: { id: dbUser.id },
      data: {
        sport: clean(input.sport, 50) || null,
        position: clean(input.position, 50) || null,
        jerseyNumber: clean(input.jerseyNumber, 10) || null,
        experience: clean(input.experience, 1000) || null,
      },
    })
    revalidatePath("/dashboard/profile")
    return { ok: true }
  } catch {
    return { ok: false, error: "Could not save sports info. Please try again." }
  }
}

export async function savePreferences(input: Record<string, unknown>): Promise<SaveResult> {
  try {
    const dbUser = await getCurrentUser()
    const existing =
      dbUser.preferences && typeof dbUser.preferences === "object" && !Array.isArray(dbUser.preferences)
        ? (dbUser.preferences as Record<string, unknown>)
        : {}

    const next: Record<string, unknown> = { ...existing }
    for (const [key, value] of Object.entries(input)) {
      if (typeof value === "boolean") next[key] = value
      else if (typeof value === "string") next[key] = clean(value, 100)
    }

    await prisma.user.update({
      where: { id: dbUser.id },
      data: { preferences: next as any },
    })
    revalidatePath("/dashboard/profile")
    return { ok: true }
  } catch {
    return { ok: false, error: "Could not save preferences. Please try again." }
  }
}
