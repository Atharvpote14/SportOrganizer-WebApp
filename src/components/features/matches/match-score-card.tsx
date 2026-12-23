import Link from "next/link"
import { Card } from "@/components/ui/card"
import { StatusChip } from "@/components/ui/status-chip"
import { TeamBadge } from "@/components/features/matches/team-badge"
import { MatchEventPopup } from "@/components/features/matches/match-event-popup"
import {
  MATCH_STATUS_CHIP,
  formatMatchShortDate,
  formatMatchTime,
  formatScoreDetail,
  matchHasScore,
  matchResultText,
  matchWinner,
  type MatchScoreCardData,
} from "@/lib/matches"
import { cn } from "@/lib/utils"

/**
 * Scoreboard card in the style of a live match score:
 * date at top, team logos and names on the sides, scores with overs in the middle,
 * and the result and match info lines at the bottom. It links to the full scorecard page.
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
  const homeDetail = formatScoreDetail(match.homeScoreDetail)
  const awayDetail = formatScoreDetail(match.awayScoreDetail)

  const mainLine =
    resultText ?? (isLive ? "Live now" : match.status === "SCHEDULED" ? `Starts at ${formatMatchTime(match.date)}` : null)
  const infoLine =
    match.resultInfo?.trim() ||
    [
      showTournament ? match.tournamentName : match.sportLabel,
      match.round,
      match.venue,
    ]
      .filter(Boolean)
      .join(" · ")

  return (
    <Link
      href={`/matches/${match.id}`}
      className="block h-full rounded-[var(--radius-lg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ready)]"
      aria-label={`Open scorecard for ${match.homeTeamName} vs ${match.awayTeamName}`}
    >
      <Card
        className={cn(
          "card-hover relative h-full overflow-hidden transition-colors",
          isLive && "border-[var(--ready)]"
        )}
      >
        <MatchEventPopup text={match.lastEventText} at={match.lastEventAt} />
        <div className="flex h-full flex-col p-4 sm:p-5">
          {/* Date and status */}
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              {formatMatchShortDate(match.date)}
            </span>
            <StatusChip status={chip.status} label={chip.label} size="sm" />
          </div>

          {/* Teams and scores */}
          <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto_auto_minmax(0,1fr)] items-start gap-x-2 sm:gap-x-3">
            <div className="flex min-w-0 flex-col items-center text-center">
              <TeamBadge
                name={match.homeTeamName}
                logo={match.homeTeamLogo}
                size="xl"
                className="h-14 w-14 rounded-2xl sm:h-16 sm:w-16"
              />
              <p className="mt-2.5 w-full truncate font-heading text-xs font-semibold text-[var(--text-primary)] sm:text-base">
                {match.homeTeamName}
              </p>
            </div>

            <div className="flex flex-col items-center pt-1.5 sm:pt-2">
              <span
                className={cn(
                  "font-heading text-2xl font-bold leading-none tabular-nums sm:text-3xl",
                  winner === "home" ? "text-[var(--ready)]" : "text-[var(--text-primary)]"
                )}
              >
                {hasScore ? match.homeScore : "—"}
              </span>
              <span className="mt-1.5 h-4 text-xs leading-4 tabular-nums text-[var(--text-secondary)]">
                {hasScore && homeDetail ? homeDetail : ""}
              </span>
            </div>

            <div className="flex flex-col items-center pt-1.5 sm:pt-2">
              <span
                className={cn(
                  "font-heading text-2xl font-bold leading-none tabular-nums sm:text-3xl",
                  winner === "away" ? "text-[var(--ready)]" : "text-[var(--text-primary)]"
                )}
              >
                {hasScore ? match.awayScore : "—"}
              </span>
              <span className="mt-1.5 h-4 text-xs leading-4 tabular-nums text-[var(--text-secondary)]">
                {hasScore && awayDetail ? awayDetail : ""}
              </span>
            </div>

            <div className="flex min-w-0 flex-col items-center text-center">
              <TeamBadge
                name={match.awayTeamName}
                logo={match.awayTeamLogo}
                size="xl"
                className="h-14 w-14 rounded-2xl sm:h-16 sm:w-16"
              />
              <p className="mt-2.5 w-full truncate font-heading text-xs font-semibold text-[var(--text-primary)] sm:text-base">
                {match.awayTeamName}
              </p>
            </div>
          </div>

          {/* Result and match info */}
          <div className="mt-5 space-y-1 text-center">
            {mainLine && (
              <p
                className={cn(
                  "text-sm font-semibold sm:text-[15px]",
                  isLive || winner ? "text-[var(--ready)]" : "text-[var(--text-primary)]"
                )}
              >
                {isLive && (
                  <span
                    className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[var(--ready)] align-middle animate-pulse"
                    aria-hidden="true"
                  />
                )}
                {mainLine}
              </p>
            )}
            {infoLine && (
              <p className="truncate text-xs text-[var(--text-secondary)] sm:text-sm">{infoLine}</p>
            )}
          </div>
        </div>
      </Card>
    </Link>
  )
}
