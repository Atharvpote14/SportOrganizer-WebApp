import { requireSession } from "@/lib/session"
import { getMatchesForDashboard } from "@/lib/queries/matches"
import { MatchesManager } from "@/components/features/matches/matches-manager"

export const dynamic = "force-dynamic"

export default async function MatchesPage() {
  const { user } = await requireSession("/dashboard/matches")
  const matches = await getMatchesForDashboard()

  return <MatchesManager matches={matches} role={user.role} />
}
