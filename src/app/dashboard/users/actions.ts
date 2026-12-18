"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/session"

const VALID_ROLES = ["STUDENT", "ORGANIZER", "ADMIN", "SUPER_ADMIN"] as const
const PRIMARY_SUPER_ADMIN_EMAIL = "support.sportorganizer@gmail.com"

export async function updateUserRole(userId: string, role: string) {
  const { user } = await requireRole("SUPER_ADMIN", "/dashboard/users")

  if (!VALID_ROLES.includes(role as (typeof VALID_ROLES)[number])) {
    return { ok: false, error: "Invalid role" }
  }

  if (userId === user.id) {
    return { ok: false, error: "You cannot change your own role" }
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  })

  if (!target) {
    return { ok: false, error: "User not found" }
  }

  if (target.email === PRIMARY_SUPER_ADMIN_EMAIL) {
    return { ok: false, error: "The primary Super Admin role cannot be changed" }
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  })

  revalidatePath("/dashboard/users")
  revalidatePath("/dashboard")

  return { ok: true }
}
