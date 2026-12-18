import { requireSession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { ProfileForm, type ProfileUser } from "@/components/features/profile/profile-form"

export const dynamic = "force-dynamic"

function parsePreferences(value: unknown): ProfileUser["preferences"] {
  const defaults: ProfileUser["preferences"] = {
    darkMode: false,
    compactView: false,
    autoRefresh: true,
    emailNotifs: true,
    pushNotifs: true,
    matchReminders: true,
    resultUpdates: true,
    announcements: true,
    marketing: false,
    frequency: "instant",
    quietHours: "10:00 PM - 7:00 AM",
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return defaults
  const record = value as Record<string, unknown>
  const result = { ...defaults }
  for (const key of Object.keys(defaults) as Array<keyof ProfileUser["preferences"]>) {
    const raw = record[key]
    if (typeof raw === typeof defaults[key] && raw !== undefined) {
      ;(result as Record<string, unknown>)[key] = raw
    }
  }
  return result
}

export default async function ProfilePage() {
  const { user } = await requireSession("/dashboard/profile")

  // Load the profile by the signed-in user's email (their Google account).
  let dbUser = user.email
    ? await prisma.user.findUnique({ where: { email: user.email } })
    : null

  if (!dbUser && user.email) {
    dbUser = await prisma.user.create({
      data: {
        email: user.email,
        name: user.name ?? user.email.split("@")[0],
        image: user.image ?? null,
        emailVerified: new Date(),
        role: user.role,
      },
    })
  }

  const profile: ProfileUser = {
    id: dbUser?.id ?? user.id,
    name: dbUser?.name ?? user.name ?? (user.email ? user.email.split("@")[0] : "User"),
    email: dbUser?.email ?? user.email ?? "",
    image: dbUser?.image ?? user.image ?? null,
    role: dbUser?.role ?? user.role,
    createdAt: (dbUser?.createdAt ?? new Date()).toISOString(),
    phone: dbUser?.phone ?? "",
    dateOfBirth: dbUser?.dateOfBirth ?? "",
    address: dbUser?.address ?? "",
    bio: dbUser?.bio ?? "",
    sport: dbUser?.sport ?? "",
    position: dbUser?.position ?? "",
    jerseyNumber: dbUser?.jerseyNumber ?? "",
    experience: dbUser?.experience ?? "",
    emergencyContact: dbUser?.emergencyContact ?? "",
    medicalInfo: dbUser?.medicalInfo ?? "",
    preferences: parsePreferences(dbUser?.preferences),
  }

  return <ProfileForm profile={profile} />
}
