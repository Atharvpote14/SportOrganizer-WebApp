import { getServerSession } from "next-auth"
import { authOptions } from "@/auth"
import { redirect } from "next/navigation"

export interface SessionUser {
  id: string
  name: string | null
  email: string | null
  image: string | null
  role: string
}

export interface AuthSession {
  user: SessionUser
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  return {
    id: session.user.id,
    name: session.user.name ?? null,
    email: session.user.email ?? null,
    image: session.user.image ?? null,
    role: (session.user.role as string) || "STUDENT",
  }
}

/**
 * Returns the session user or redirects to /login.
 * Use in Server Components / Server Actions / Route Handlers.
 */
export async function requireSession(callbackUrl?: string): Promise<AuthSession> {
  const user = await getSessionUser()
  if (!user) {
    const query = callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
    redirect(`/login${query}`)
  }
  return { user }
}

/**
 * Returns the session user and enforces a minimum role.
 * Throws/redirects if the user lacks the role.
 */
export async function requireRole(minRole: "STUDENT" | "ORGANIZER" | "ADMIN" | "SUPER_ADMIN", callbackUrl?: string): Promise<AuthSession> {
  const session = await requireSession(callbackUrl)
  const hierarchy: Record<string, number> = {
    STUDENT: 0,
    ORGANIZER: 1,
    ADMIN: 2,
    SUPER_ADMIN: 3,
  }
  if ((hierarchy[session.user.role] ?? -1) < hierarchy[minRole]) {
    redirect("/dashboard?error=forbidden")
  }
  return session
}