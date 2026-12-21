import { requireRole } from "@/lib/session"
import { getTeamFormOptions } from "@/lib/queries/teams"
import TeamForm from "@/components/features/teams/team-form"

export const dynamic = "force-dynamic"

export default async function NewTeamPage() {
  const { user } = await requireRole("ORGANIZER", "/dashboard/teams/new")
  const { tournaments, captains } = await getTeamFormOptions()

  return (
    <TeamForm
      mode="create"
      role={user.role}
      currentUser={{
        id: user.id,
        name: user.name ?? user.email ?? "Current user",
        email: user.email ?? "",
      }}
      tournaments={tournaments}
      captains={captains}
    />
  )
}
