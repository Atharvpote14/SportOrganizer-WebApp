import { notFound } from "next/navigation"
import { requireRole } from "@/lib/session"
import { getTeamForEdit, getTeamFormOptions } from "@/lib/queries/teams"
import TeamForm from "@/components/features/teams/team-form"

export const dynamic = "force-dynamic"

export default async function EditTeamPage({ params }: { params: { id: string } }) {
  const { user } = await requireRole("ORGANIZER", `/dashboard/teams/${params.id}/edit`)
  const team = await getTeamForEdit(params.id)

  if (!team) notFound()

  const { tournaments, captains } = await getTeamFormOptions()

  return (
    <TeamForm
      mode="edit"
      teamId={team.id}
      role={user.role}
      currentUser={{
        id: user.id,
        name: user.name ?? user.email ?? "Current user",
        email: user.email ?? "",
      }}
      tournaments={tournaments}
      captains={captains}
      initialData={team.form}
      extra={{
        createdAt: team.createdAt,
        updatedAt: team.updatedAt,
        memberCount: team.memberCount,
        matchesCount: team.matchesCount,
      }}
    />
  )
}
