import { requireRole } from "@/lib/session"
import { getMatchFormOptions } from "@/lib/queries/matches"
import MatchForm from "@/components/features/matches/match-form"

export const dynamic = "force-dynamic"

export default async function NewMatchPage() {
  const { user } = await requireRole("ORGANIZER", "/dashboard/matches/new")
  const options = await getMatchFormOptions()

  return <MatchForm mode="create" role={user.role} options={options} />
}
