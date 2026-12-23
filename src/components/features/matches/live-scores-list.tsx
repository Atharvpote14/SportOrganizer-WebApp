"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Activity } from "lucide-react"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip } from "@/components/ui/status-chip"
import { Card, CardContent } from "@/components/ui/card"
import { MatchScoreCard } from "@/components/features/matches/match-score-card"
import type { PublicLiveScoresData } from "@/lib/queries/matches"

export function LiveScoresList({ scores }: { scores: PublicLiveScoresData }) {
  const router = useRouter()

  // Scores update by themselves while the page is open.
  React.useEffect(() => {
    const interval = window.setInterval(() => router.refresh(), 3000)
    return () => window.clearInterval(interval)
  }, [router])

  const { live, upcoming, recent } = scores
  const hasAny = live.length > 0 || upcoming.length > 0 || recent.length > 0

  return (
    <div className="section bg-[var(--bgsunk)]">
      <div className="container space-y-8">
        <PageHeader
          title="Live Scores"
          description="Follow live matches, upcoming games, and recent results. Scores update by themselves every 3 seconds."
          eyebrow="Matches"
          action={
            live.length > 0 ? (
              <StatusChip status="ready" label={`${live.length} live now`} size="md" />
            ) : undefined
          }
        />

        {!hasAny && (
          <Card>
            <CardContent className="p-10 text-center">
              <Activity
                className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <p className="font-heading font-semibold text-[var(--text-primary)]">
                No matches yet
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                Open an active tournament and select Live Score when matches start.
              </p>
            </CardContent>
          </Card>
        )}

        {live.length > 0 && (
          <section aria-labelledby="live-heading" className="space-y-4">
            <h2 id="live-heading" className="heading-3">
              Live Now
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {live.map((match) => (
                <MatchScoreCard key={match.id} match={match} />
              ))}
            </div>
          </section>
        )}

        {upcoming.length > 0 && (
          <section aria-labelledby="upcoming-heading" className="space-y-4">
            <h2 id="upcoming-heading" className="heading-3">
              Upcoming Matches
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((match) => (
                <MatchScoreCard key={match.id} match={match} />
              ))}
            </div>
          </section>
        )}

        {recent.length > 0 && (
          <section aria-labelledby="recent-heading" className="space-y-4">
            <h2 id="recent-heading" className="heading-3">
              Recent Results
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((match) => (
                <MatchScoreCard key={match.id} match={match} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
