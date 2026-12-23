export type MatchChipVariant = "ready" | "waiting" | "warn" | "info" | "blocked" | "text-muted"

export const MATCH_STATUS_CHIP: Record<string, { label: string; status: MatchChipVariant }> = {
  SCHEDULED: { label: "Scheduled", status: "waiting" },
  LIVE: { label: "Live", status: "ready" },
  COMPLETED: { label: "Completed", status: "info" },
  POSTPONED: { label: "Postponed", status: "warn" },
  CANCELLED: { label: "Cancelled", status: "blocked" },
}

export interface MatchScoreCardData {
  id: string
  tournamentId: string
  tournamentName: string
  sport: string
  sportLabel: string
  round: string | null
  venue: string | null
  date: string
  status: string
  homeTeamId: string
  homeTeamName: string
  homeTeamShortName: string | null
  homeTeamLogo: string | null
  awayTeamId: string
  awayTeamName: string
  awayTeamShortName: string | null
  awayTeamLogo: string | null
  homeScore: number | null
  awayScore: number | null
  homeScoreDetail: string | null
  awayScoreDetail: string | null
  resultText: string | null
  resultInfo: string | null
  lastEventText: string | null
  lastEventAt: string | null
}

export interface MatchFormInput {
  tournamentId: string
  homeTeamId: string
  awayTeamId: string
  date: string
  venue: string
  round: string
  status: string
  homeScore: number | null
  awayScore: number | null
  homeScoreDetail: string
  awayScoreDetail: string
  resultText: string
  resultInfo: string
  notes: string
}

export interface MatchEditData {
  id: string
  form: MatchFormInput
}

export interface MatchFormOptionsData {
  tournaments: Array<{ id: string; name: string; sportLabel: string }>
  teams: Array<{
    id: string
    name: string
    shortName: string | null
    logo: string | null
    tournamentId: string
    tournamentName: string
  }>
}

export type MatchActionResult = { ok: true; id: string } | { ok: false; error: string }

export const MATCH_STATUS_VALUES = ["SCHEDULED", "LIVE", "COMPLETED", "POSTPONED", "CANCELLED"]

export function matchHasScore(match: Pick<MatchScoreCardData, "homeScore" | "awayScore">): boolean {
  return match.homeScore !== null && match.awayScore !== null
}

export function matchWinner(
  match: Pick<MatchScoreCardData, "homeScore" | "awayScore" | "status">
): "home" | "away" | "draw" | null {
  if (match.status !== "COMPLETED" || !matchHasScore(match)) return null
  if (match.homeScore! > match.awayScore!) return "home"
  if (match.homeScore! < match.awayScore!) return "away"
  return "draw"
}

/** Short status line in the style of a live scoreboard. */
export function matchResultText(match: MatchScoreCardData): string | null {
  if (match.resultText?.trim()) return match.resultText.trim()
  if (match.status === "LIVE") return "Live now"
  if (match.status === "COMPLETED") {
    const winner = matchWinner(match)
    if (winner === "home") return `${match.homeTeamName} won`
    if (winner === "away") return `${match.awayTeamName} won`
    if (winner === "draw") return "Match drawn"
    return "Match completed"
  }
  if (match.status === "POSTPONED") return "Match postponed"
  if (match.status === "CANCELLED") return "Match cancelled"
  return null
}

/** Score detail shown in parentheses, like "(42.1)". */
export function formatScoreDetail(detail: string | null | undefined): string | null {
  const text = detail?.trim().replace(/^\((.*)\)$/, "$1").trim()
  return text ? `(${text})` : null
}

/** Date like "15 Nov" for the live score card. */
export function formatMatchShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  })
}

export function matchShortLabel(name: string, shortName: string | null): string {
  return shortName?.trim() || name
}

function pad(n: number): string {
  return String(n).padStart(2, "0")
}

export function formatMatchDateTime(iso: string): string {
  const d = new Date(iso)
  return `${d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  })} IST`
}

export function formatMatchDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Kolkata",
  })
}

export function formatMatchTime(iso: string): string {
  return `${new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  })} IST`
}

/** Convert a Date to a datetime-local input value in India time (IST). */
export function toIstDateTimeInput(date: Date): string {
  const ist = new Date(date.getTime() + 330 * 60 * 1000)
  return `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${pad(ist.getUTCDate())}T${pad(
    ist.getUTCHours()
  )}:${pad(ist.getUTCMinutes())}`
}

/** Quick score buttons for the scorekeeper, per sport. */
export interface ScoreButtonPreset {
  points: number
  label: string
}

export function scoreButtonPresets(sport: string): ScoreButtonPreset[] {
  switch (sport) {
    case "CRICKET":
      return [
        { points: 0, label: "0" },
        { points: 1, label: "+1" },
        { points: 2, label: "+2" },
        { points: 3, label: "+3" },
        { points: 4, label: "+4" },
        { points: 6, label: "+6" },
      ]
    case "FOOTBALL":
    case "HOCKEY":
      return [{ points: 1, label: "Goal +1" }]
    case "BASKETBALL":
      return [
        { points: 1, label: "+1" },
        { points: 2, label: "+2" },
        { points: 3, label: "+3" },
      ]
    default:
      return [{ points: 1, label: "+1" }]
  }
}

/** Popup text that live viewers see after a score event. */
export function scoreEventPopup(sport: string, points: number): string {
  if (sport === "FOOTBALL" || sport === "HOCKEY") return "GOAL!"
  if (sport === "CRICKET") {
    if (points === 0) return "Dot ball"
    return points >= 4 ? `${points}!` : `+${points}`
  }
  return `+${points}`
}

/** Move cricket overs on by one ball: "42.1" -> "42.2", "42.5" -> "43.0", empty -> "0.1". */
export function advanceCricketOvers(detail: string | null | undefined): string {
  const text = detail?.trim().replace(/^\((.*)\)$/, "$1").trim() ?? ""
  if (!text) return "0.1"
  const match = /^(\d+)(?:\.(\d+))?$/.exec(text)
  if (!match) return text
  let overs = Number(match[1])
  let balls = match[2] ? Number(match[2]) : 0
  balls += 1
  if (balls > 5) {
    overs += 1
    balls = 0
  }
  return `${overs}.${balls}`
}

/** Parse a datetime-local input value as India time (IST). */
export function parseIstDateTimeInput(value: string): Date | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  const d = trimmed.length === 16 ? new Date(`${trimmed}:00+05:30`) : new Date(trimmed)
  return Number.isNaN(d.getTime()) ? null : d
}
