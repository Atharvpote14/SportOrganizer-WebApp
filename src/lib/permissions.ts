import { getServerSession } from "next-auth"
import { authOptions } from "@/auth"

export type Role = "STUDENT" | "ORGANIZER" | "ADMIN" | "SUPER_ADMIN"

export const roleHierarchy: Record<Role, number> = {
  STUDENT: 0,
  ORGANIZER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
}

export type Permission =
  | "tournaments:read"
  | "tournaments:create"
  | "tournaments:update"
  | "tournaments:delete"
  | "matches:read"
  | "matches:create"
  | "matches:update"
  | "matches:delete"
  | "teams:read"
  | "teams:create"
  | "teams:update"
  | "teams:delete"
  | "registrations:read"
  | "registrations:create"
  | "registrations:update"
  | "registrations:delete"
  | "results:read"
  | "results:create"
  | "results:update"
  | "results:delete"
  | "standings:read"
  | "standings:create"
  | "standings:update"
  | "standings:delete"
  | "announcements:read"
  | "announcements:create"
  | "announcements:update"
  | "announcements:delete"
  | "users:read"
  | "users:update"
  | "users:delete"
  | "settings:read"
  | "settings:update"

const rolePermissions: Record<Role, Permission[]> = {
  STUDENT: [
    "tournaments:read",
    "matches:read",
    "teams:read",
    "teams:create",
    "teams:update",
    "results:read",
    "standings:read",
    "announcements:read",
    "registrations:create",
  ],
  ORGANIZER: [
    "tournaments:read",
    "tournaments:create",
    "tournaments:update",
    "matches:read",
    "matches:create",
    "matches:update",
    "teams:read",
    "teams:create",
    "teams:update",
    "registrations:read",
    "registrations:update",
    "results:read",
    "results:create",
    "results:update",
    "standings:read",
    "standings:create",
    "standings:update",
    "announcements:read",
    "announcements:create",
    "announcements:update",
    "announcements:delete",
  ],
  ADMIN: [
    "tournaments:read",
    "tournaments:create",
    "tournaments:update",
    "tournaments:delete",
    "matches:read",
    "matches:create",
    "matches:update",
    "matches:delete",
    "teams:read",
    "teams:create",
    "teams:update",
    "teams:delete",
    "registrations:read",
    "registrations:create",
    "registrations:update",
    "registrations:delete",
    "results:read",
    "results:create",
    "results:update",
    "results:delete",
    "standings:read",
    "standings:create",
    "standings:update",
    "standings:delete",
    "announcements:read",
    "announcements:create",
    "announcements:update",
    "announcements:delete",
    "users:read",
    "users:update",
  ],
  SUPER_ADMIN: [
    "tournaments:read",
    "tournaments:create",
    "tournaments:update",
    "tournaments:delete",
    "matches:read",
    "matches:create",
    "matches:update",
    "matches:delete",
    "teams:read",
    "teams:create",
    "teams:update",
    "teams:delete",
    "registrations:read",
    "registrations:create",
    "registrations:update",
    "registrations:delete",
    "results:read",
    "results:create",
    "results:update",
    "results:delete",
    "standings:read",
    "standings:create",
    "standings:update",
    "standings:delete",
    "announcements:read",
    "announcements:create",
    "announcements:update",
    "announcements:delete",
    "users:read",
    "users:update",
    "users:delete",
    "settings:read",
    "settings:update",
  ],
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role].includes(permission)
}

export function hasRole(userRole: Role, requiredRole: Role): boolean {
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole]
}

export function getUserPermissions(role: Role): Permission[] {
  return rolePermissions[role]
}

export async function getSessionRole(): Promise<Role> {
  const session = await getServerSession(authOptions)
  return (session?.user?.role as Role) || "STUDENT"
}

export async function requirePermission(permission: Permission): Promise<Role> {
  const role = await getSessionRole()
  if (!hasPermission(role, permission)) {
    throw new Error(`Insufficient permissions: ${permission} required`)
  }
  return role
}

export async function requireRole(requiredRole: Role): Promise<Role> {
  const role = await getSessionRole()
  if (!hasRole(role, requiredRole)) {
    throw new Error(`Insufficient role: ${requiredRole} required`)
  }
  return role
}

export function canAccessRoute(role: Role, path: string): boolean {
  const routeRoles: Record<string, Role> = {
    "/dashboard/registrations": "ORGANIZER",
    "/dashboard/results": "ORGANIZER",
    "/dashboard/standings": "ORGANIZER",
    "/dashboard/announcements": "ORGANIZER",
    "/dashboard/users": "SUPER_ADMIN",
    "/dashboard/tournaments": "STUDENT",
    "/dashboard/matches": "STUDENT",
    "/dashboard/teams": "STUDENT",
    "/dashboard/notifications": "STUDENT",
    "/dashboard/profile": "STUDENT",
    "/dashboard/settings": "STUDENT",
    "/dashboard": "STUDENT",
  }

  for (const [route, requiredRole] of Object.entries(routeRoles)) {
    if (path.startsWith(route)) {
      return hasRole(role, requiredRole)
    }
  }
  return true
}