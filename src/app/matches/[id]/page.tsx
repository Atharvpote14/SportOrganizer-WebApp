import { notFound } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import { getMatchDetail } from "@/lib/queries/matches"
import { MatchDetail } from "@/components/features/matches/match-detail"

export const dynamic = "force-dynamic"

const roleHierarchy: Record<string, number> = {
  STUDENT: 0,
  ORGANIZER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
}

export default async function MatchDetailPage({ params }: { params: { id: string } }) {
  const [match, user] = await Promise.all([getMatchDetail(params.id), getSessionUser()])

  if (!match) notFound()

  const role = user?.role ?? "STUDENT"
  const canManage = (roleHierarchy[role] ?? 0) >= roleHierarchy.ORGANIZER

  if (!match.isPublic && !canManage) notFound()

  return <MatchDetail match={match} canManage={canManage} />
}
