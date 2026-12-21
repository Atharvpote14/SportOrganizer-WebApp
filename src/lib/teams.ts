export interface TeamFormInput {
  name: string
  shortName: string
  tournamentId: string
  captainId: string
  status: string
  logoUrl: string
  maxPlayers: number
}

export interface TeamOption {
  id: string
  name: string
  sportLabel: string
  maxPlayersPerTeam: number
}

export interface CaptainOption {
  id: string
  name: string
  email: string
  role: string
}

export interface DashboardTeam {
  id: string
  name: string
  shortName: string | null
  logo: string | null
  tournamentId: string
  tournamentName: string
  sportLabel: string
  captainName: string | null
  status: string
  statusLabel: string
  maxPlayers: number
  memberCount: number
  canEdit: boolean
  canDelete: boolean
}

export interface TeamMemberRow {
  id: string
  userId: string
  name: string
  email: string
  image: string | null
  role: string
  roleLabel: string
  joinedAt: string
}

export interface TeamStats {
  played: number
  won: number
  drawn: number
  lost: number
}

export interface TeamDetailData {
  id: string
  name: string
  shortName: string | null
  logo: string | null
  status: string
  statusLabel: string
  maxPlayers: number
  tournamentId: string
  tournamentName: string
  tournamentStatusLabel: string
  sportLabel: string
  captainId: string | null
  captainName: string | null
  captainEmail: string | null
  createdAt: string
  updatedAt: string
  matchesCount: number
  members: TeamMemberRow[]
  stats: TeamStats
  canEdit: boolean
  canDelete: boolean
  canManageMembers: boolean
}

export interface TeamEditData {
  id: string
  name: string
  captainId: string | null
  createdAt: string
  updatedAt: string
  memberCount: number
  matchesCount: number
  form: TeamFormInput
}

export type TeamActionResult = { ok: true; id: string } | { ok: false; error: string }
export type TeamSimpleResult = { ok: true } | { ok: false; error: string }

export const TEAM_STATUS_OPTIONS = [
  { value: "pending", label: "Pending Approval" },
  { value: "approved", label: "Approved" },
  { value: "active", label: "Active" },
  { value: "waitlisted", label: "Waitlisted" },
  { value: "eliminated", label: "Eliminated" },
  { value: "rejected", label: "Rejected" },
]

export const TEAM_STATUS_TO_DB: Record<string, string> = {
  pending: "PENDING",
  approved: "APPROVED",
  active: "ACTIVE",
  waitlisted: "WAITLISTED",
  eliminated: "ELIMINATED",
  rejected: "REJECTED",
}

export const DB_TO_TEAM_STATUS: Record<string, string> = Object.fromEntries(
  Object.entries(TEAM_STATUS_TO_DB).map(([form, db]) => [db, form])
)

export function teamStatusLabel(dbValue: string): string {
  const key = DB_TO_TEAM_STATUS[dbValue]
  return TEAM_STATUS_OPTIONS.find((o) => o.value === key)?.label ?? dbValue
}

export type TeamChipVariant = "ready" | "waiting" | "warn" | "info" | "blocked" | "text-muted"

export function teamStatusChip(dbValue: string): TeamChipVariant {
  switch (dbValue) {
    case "PENDING":
      return "waiting"
    case "APPROVED":
      return "ready"
    case "ACTIVE":
      return "info"
    case "WAITLISTED":
      return "warn"
    case "REJECTED":
      return "blocked"
    default:
      return "text-muted"
  }
}

export const MEMBER_ROLE_OPTIONS = [
  { value: "player", label: "Player" },
  { value: "coach", label: "Coach" },
  { value: "manager", label: "Manager" },
]

export const MEMBER_ROLE_TO_DB: Record<string, string> = {
  player: "PLAYER",
  coach: "COACH",
  manager: "MANAGER",
}

export function memberRoleLabel(dbValue: string): string {
  if (dbValue === "CAPTAIN") return "Captain"
  return MEMBER_ROLE_OPTIONS.find((o) => MEMBER_ROLE_TO_DB[o.value] === dbValue)?.label ?? dbValue
}

export function isStaffRole(role: string): boolean {
  return ["ORGANIZER", "ADMIN", "SUPER_ADMIN"].includes(role)
}

export function canManageTeam(role: string): boolean {
  return isStaffRole(role)
}

export function canDeleteTeam(role: string): boolean {
  return ["ADMIN", "SUPER_ADMIN"].includes(role)
}
