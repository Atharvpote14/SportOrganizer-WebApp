import { notFound } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import { getTournamentDetail } from "@/lib/queries/tournaments"
import { TournamentDetail } from "@/components/features/tournaments/tournament-detail"

export const dynamic = "force-dynamic"

const roleHierarchy: Record<string, number> = {
  STUDENT: 0,
  ORGANIZER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
}

export default async function TournamentDetailPage({ params }: { params: { id: string } }) {
  const [tournament, user] = await Promise.all([
    getTournamentDetail(params.id),
    getSessionUser(),
  ])

  if (!tournament) notFound()

  const role = user?.role ?? "STUDENT"
  const canManage = (roleHierarchy[role] ?? 0) >= roleHierarchy.ORGANIZER

  if (!tournament.isPublic && !canManage) notFound()

  return <TournamentDetail tournament={tournament} canManage={canManage} />
}
