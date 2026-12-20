import { requireSession } from "@/lib/session"
import { getTournamentsForDashboard } from "@/lib/queries/tournaments"
import { TournamentsManager } from "@/components/features/tournaments/tournaments-manager"

export const dynamic = "force-dynamic"

export default async function TournamentsPage() {
  const { user } = await requireSession("/dashboard/tournaments")
  const tournaments = await getTournamentsForDashboard()

  return <TournamentsManager tournaments={tournaments} role={user.role} />
}
