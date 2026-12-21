import { notFound } from "next/navigation"
import { requireRole } from "@/lib/session"
import { getMatchForEdit, getMatchFormOptions } from "@/lib/queries/matches"
import MatchForm from "@/components/features/matches/match-form"

export const dynamic = "force-dynamic"

export default async function EditMatchPage({ params }: { params: { id: string } }) {
  const { user } = await requireRole("ORGANIZER", `/dashboard/matches/${params.id}/edit`)
  const [match, options] = await Promise.all([getMatchForEdit(params.id), getMatchFormOptions()])

  if (!match) notFound()

  return (
    <MatchForm
      mode="edit"
      matchId={match.id}
      role={user.role}
      options={options}
      initialData={match.form}
    />
  )
}
