import { getPublicLiveScores } from "@/lib/queries/matches"
import { LiveScoresList } from "@/components/features/matches/live-scores-list"

export const dynamic = "force-dynamic"

export default async function MatchesPage() {
  let scores = { live: [], upcoming: [], recent: [] } as Awaited<
    ReturnType<typeof getPublicLiveScores>
  >

  try {
    scores = await getPublicLiveScores()
  } catch (error) {
    console.error("[matches] Failed to load live scores:", error)
  }

  return <LiveScoresList scores={scores} />
}
