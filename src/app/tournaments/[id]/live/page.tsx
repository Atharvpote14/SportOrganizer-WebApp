import { notFound } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import { getTournamentLiveData } from "@/lib/queries/matches"
import { TournamentLiveScores } from "@/components/features/matches/tournament-live-scores"

export const dynamic = "force-dynamic"

const roleHierarchy: Record<string, number> = {
  STUDENT: 0,
  ORGANIZER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
}

export default async function TournamentLivePage({ params }: { params: { id: string } }) {
  const [tournament, user] = await Promise.all([
    getTournamentLiveData(params.id),
    getSessionUser(),
  ])

  if (!tournament) notFound()

  const role = user?.role ?? "STUDENT"
  const canManage = (roleHierarchy[role] ?? 0) >= roleHierarchy.ORGANIZER

  if (!tournament.isPublic && !canManage) notFound()

  return <TournamentLiveScores tournament={tournament} canManage={canManage} />
}
