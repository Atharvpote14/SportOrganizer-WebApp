import Link from "next/link"
import { Calendar, MapPin } from "lucide-react"
import { Card } from "@/components/ui/card"
import { StatusChip } from "@/components/ui/status-chip"
import { TeamBadge } from "@/components/features/matches/team-badge"
import {
  MATCH_STATUS_CHIP,
  formatMatchDateTime,
  matchHasScore,
  matchResultText,
  matchWinner,
  type MatchScoreCardData,
} from "@/lib/matches"
import { cn } from "@/lib/utils"

/**
 * Scoreboard card in the style of a live match score:
 * "Team A 2 - 1 Team B" with both team names and the score on one card.
 * It links to the full scorecard page.
 */
export function MatchScoreCard({
  match,
  showTournament = true,
}: {
  match: MatchScoreCardData
  showTournament?: boolean
}) {
  const chip = MATCH_STATUS_CHIP[match.status] ?? { label: match.status, status: "info" as const }
  const hasScore = matchHasScore(match)
  const winner = matchWinner(match)
  const resultText = matchResultText(match)
  const isLive = match.status === "LIVE"

  return (
    <Link
      href={`/matches/${match.id}`}
      className="block h-full rounded-[var(--radius-lg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ready)]"
      aria-label={`Open scorecard for ${match.homeTeamName} vs ${match.awayTeamName}`}
    >
      <Card
        className={cn(
          "card-hover h-full overflow-hidden transition-colors",
          isLive && "border-[var(--ready)]"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bgsunk)] px-4 py-2.5">
          <div className="min-w-0">
            {showTournament && (
              <p className="truncate text-xs font-medium text-[var(--text-secondary)]">
                {match.tournamentName}
              </p>
            )}
            <p className="truncate font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
              {[match.sportLabel, match.round].filter(Boolean).join(" · ")}
            </p>
          </div>
          <StatusChip status={chip.status} label={chip.label} size="sm" />
        </div>

        <div className="space-y-4 p-4">
          {/* Title like "IND vs PAK" */}
          <p className="text-center font-heading text-base font-semibold text-[var(--text-primary)]">
            <span className="uppercase">
              {match.homeTeamShortName || match.homeTeamName}
            </span>
            <span className="mx-2 font-normal text-[var(--text-muted)]">vs</span>
            <span className="uppercase">
              {match.awayTeamShortName || match.awayTeamName}
            </span>
          </p>

          {/* Team rows with scores */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <TeamBadge name={match.homeTeamName} logo={match.homeTeamLogo} size="md" />
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-semibold text-[var(--text-primary)]">
                    {match.homeTeamName}
                  </p>
                  {match.homeTeamShortName && (
                    <p className="caption uppercase text-[var(--text-muted)]">{match.homeTeamShortName}</p>
                  )}
                </div>
              </div>
              {hasScore && (
                <span
                  className={cn(
                    "font-heading text-2xl font-extrabold tabular-nums",
                    winner === "home" ? "text-[var(--ready)]" : "text-[var(--text-primary)]"
                  )}
                >
                  {match.homeScore}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="h-px flex-1 bg-[var(--border)]" />
              {!hasScore && (
                <span className="rounded-full border border-[var(--border)] bg-[var(--bgsunk)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--text-muted)]">
                  VS
                </span>
              )}
              <span className="h-px flex-1 bg-[var(--border)]" />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <TeamBadge name={match.awayTeamName} logo={match.awayTeamLogo} size="md" />
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-semibold text-[var(--text-primary)]">
                    {match.awayTeamName}
                  </p>
                  {match.awayTeamShortName && (
                    <p className="caption uppercase text-[var(--text-muted)]">{match.awayTeamShortName}</p>
                  )}
                </div>
              </div>
              {hasScore && (
                <span
                  className={cn(
                    "font-heading text-2xl font-extrabold tabular-nums",
                    winner === "away" ? "text-[var(--ready)]" : "text-[var(--text-primary)]"
                  )}
                >
                  {match.awayScore}
                </span>
              )}
            </div>
          </div>

          {/* Result line */}
          {(resultText || isLive) && (
            <p
              className={cn(
                "text-center text-sm font-medium",
                winner ? "text-[var(--ready)]" : isLive ? "text-[var(--ready)]" : "text-[var(--text-secondary)]"
              )}
            >
              {isLive && (
                <span
                  className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[var(--ready)] align-middle animate-pulse"
                  aria-hidden="true"
                />
              )}
              {resultText}
            </p>
          )}

          {/* Time and venue */}
          <div className="space-y-1 border-t border-[var(--border)] pt-3 text-center">
            <p className="caption flex items-center justify-center gap-1 text-[var(--text-secondary)]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatMatchDateTime(match.date)}
            </p>
            {match.venue && (
              <p className="caption flex items-center justify-center gap-1 text-[var(--text-muted)]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {match.venue}
              </p>
            )}
          </div>
        </div>
      </Card>
    </Link>
  )
}
