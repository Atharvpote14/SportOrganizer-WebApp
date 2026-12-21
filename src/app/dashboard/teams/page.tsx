import { requireSession } from "@/lib/session"
import { getTeamsForDashboard } from "@/lib/queries/teams"
import { TeamsManager } from "@/components/features/teams/teams-manager"

export const dynamic = "force-dynamic"

export default async function TeamsPage() {
  const { user } = await requireSession("/dashboard/teams")
  const teams = await getTeamsForDashboard(user)

  return <TeamsManager teams={teams} role={user.role} />
}
