import { notFound } from "next/navigation"
import { requireSession } from "@/lib/session"
import { getTeamDetail } from "@/lib/queries/teams"
import { TeamDetail } from "@/components/features/teams/team-detail"

export const dynamic = "force-dynamic"

export default async function TeamDetailPage({ params }: { params: { id: string } }) {
  const { user } = await requireSession(`/dashboard/teams/${params.id}`)
  const team = await getTeamDetail(params.id, user)

  if (!team) notFound()

  return <TeamDetail team={team} />
}
