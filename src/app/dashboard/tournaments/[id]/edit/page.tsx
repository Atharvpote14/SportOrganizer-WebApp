import { notFound } from "next/navigation"
import { requireRole } from "@/lib/session"
import { getTournamentForEdit } from "@/lib/queries/tournaments"
import TournamentForm from "@/components/features/tournaments/tournament-form"

export const dynamic = "force-dynamic"

export default async function EditTournamentPage({ params }: { params: { id: string } }) {
  const { user } = await requireRole("ORGANIZER", `/dashboard/tournaments/${params.id}/edit`)
  const tournament = await getTournamentForEdit(params.id)

  if (!tournament) notFound()

  return (
    <TournamentForm
      mode="edit"
      tournamentId={tournament.id}
      role={user.role}
      initialData={tournament.form}
      existingTeams={tournament.teams}
      extra={{
        createdAt: tournament.createdAt,
        updatedAt: tournament.updatedAt,
        registrationsCount: tournament.registrationsCount,
        matchesCount: tournament.matchesCount,
      }}
    />
  )
}
