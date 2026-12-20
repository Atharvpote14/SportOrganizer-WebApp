import { requireRole } from "@/lib/session"
import TournamentForm from "@/components/features/tournaments/tournament-form"

export default async function NewTournamentPage() {
  const { user } = await requireRole("ORGANIZER", "/dashboard/tournaments/new")

  return <TournamentForm mode="create" role={user.role} />
}
