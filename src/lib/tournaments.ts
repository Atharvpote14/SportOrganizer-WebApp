export interface TournamentTeamInput {
  name: string
  shortName?: string
}

export interface TournamentFormInput {
  name: string
  shortName: string
  sport: string
  format: string
  status: string
  description: string
  thumbnailUrl: string
  thumbnailFocusX: number
  thumbnailFocusY: number
  thumbnailZoom: number
  venue: string
  address: string
  city: string
  state: string
  country: string
  startDate: string
  endDate: string
  registrationStart: string
  registrationEnd: string
  maxTeams: number
  minPlayersPerTeam: number
  maxPlayersPerTeam: number
  entryFee: number
  prizePool: number
  rules: string
  contactEmail: string
  contactPhone: string
  isPublic: boolean
  allowWaitlist: boolean
  requireApproval: boolean
}

export interface DashboardTournament {
  id: string
  name: string
  sport: string
  sportLabel: string
  format: string
  formatLabel: string
  status: string
  startDate: string
  endDate: string | null
  location: string | null
  maxTeams: number
  registeredTeams: number
  thumbnailUrl: string | null
  thumbnailFocusX: number
  thumbnailFocusY: number
  thumbnailZoom: number
}

export type TournamentActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string }

export const SPORT_OPTIONS = [
  { value: "football", label: "Football" },
  { value: "basketball", label: "Basketball" },
  { value: "cricket", label: "Cricket" },
  { value: "volleyball", label: "Volleyball" },
  { value: "tennis", label: "Tennis" },
  { value: "badminton", label: "Badminton" },
  { value: "table_tennis", label: "Table Tennis" },
  { value: "hockey", label: "Hockey" },
  { value: "rugby", label: "Rugby" },
  { value: "swimming", label: "Swimming" },
  { value: "athletics", label: "Athletics" },
  { value: "other", label: "Other" },
]

export const FORMAT_OPTIONS = [
  { value: "knockout", label: "Knockout" },
  { value: "double_knockout", label: "Double Elimination" },
  { value: "league", label: "League/Round Robin" },
  { value: "group_knockout", label: "Group Stage + Knockout" },
  { value: "swiss", label: "Swiss System" },
]

export const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "registration_open", label: "Registration Open" },
  { value: "registration_closed", label: "Registration Closed" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
]

export const SPORT_TO_DB: Record<string, string> = {
  football: "FOOTBALL",
  basketball: "BASKETBALL",
  cricket: "CRICKET",
  volleyball: "VOLLEYBALL",
  tennis: "TENNIS",
  badminton: "BADMINTON",
  table_tennis: "TABLE_TENNIS",
  hockey: "HOCKEY",
  rugby: "RUGBY",
  swimming: "SWIMMING",
  athletics: "ATHLETICS",
  other: "OTHER",
}

export const DB_TO_SPORT: Record<string, string> = Object.fromEntries(
  Object.entries(SPORT_TO_DB).map(([form, db]) => [db, form])
)

export const FORMAT_TO_DB: Record<string, string> = {
  knockout: "SINGLE_ELIMINATION",
  double_knockout: "DOUBLE_ELIMINATION",
  league: "ROUND_ROBIN",
  group_knockout: "GROUP_STAGE_KNOCKOUT",
  swiss: "SWISS",
}

export const DB_TO_FORMAT: Record<string, string> = Object.fromEntries(
  Object.entries(FORMAT_TO_DB).map(([form, db]) => [db, form])
)

export const STATUS_TO_DB: Record<string, string> = {
  draft: "DRAFT",
  registration_open: "REGISTRATION_OPEN",
  registration_closed: "REGISTRATION_CLOSED",
  ongoing: "IN_PROGRESS",
  completed: "COMPLETED",
  cancelled: "CANCELLED",
}

export const DB_TO_STATUS: Record<string, string> = Object.fromEntries(
  Object.entries(STATUS_TO_DB).map(([form, db]) => [db, form])
)

export function sportLabel(dbValue: string): string {
  const key = DB_TO_SPORT[dbValue]
  return SPORT_OPTIONS.find((o) => o.value === key)?.label ?? dbValue
}

export function formatLabel(dbValue: string): string {
  const key = DB_TO_FORMAT[dbValue]
  return FORMAT_OPTIONS.find((o) => o.value === key)?.label ?? dbValue
}

export function statusLabel(dbValue: string): string {
  const key = DB_TO_STATUS[dbValue]
  return STATUS_OPTIONS.find((o) => o.value === key)?.label ?? dbValue
}

function pad(n: number): string {
  return String(n).padStart(2, "0")
}

export const THUMBNAIL_ZOOM_MIN = 1
export const THUMBNAIL_ZOOM_MAX = 3

export const MATCH_STATUS_OPTIONS = [
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "LIVE", label: "Live" },
  { value: "COMPLETED", label: "Completed" },
  { value: "POSTPONED", label: "Postponed" },
  { value: "CANCELLED", label: "Cancelled" },
]

export function matchStatusLabel(value: string): string {
  return MATCH_STATUS_OPTIONS.find((o) => o.value === value)?.label ?? value
}

/** Accept an empty value, an http(s) link, or a site-relative image path. */
export function isValidImageUrl(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return true
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//") && trimmed.length > 1
  try {
    const url = new URL(trimmed)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

export function toDateInput(date: Date | null): string {
  if (!date) return ""
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

export function toDateTimeInput(date: Date | null): string {
  if (!date) return ""
  return `${toDateInput(date)}T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`
}
