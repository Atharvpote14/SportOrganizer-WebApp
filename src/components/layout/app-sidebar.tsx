"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  LayoutDashboard,
  Trophy,
  Users,
  Calendar,
  ClipboardList,
  BarChart3,
  Megaphone,
  Bell,
  User,
  Settings,
  LogOut,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react"
import { cn } from "@/lib/utils"

const roleHierarchy: Record<string, number> = {
  STUDENT: 0,
  ORGANIZER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
}

const roleLabels: Record<string, string> = {
  STUDENT: "Student",
  ORGANIZER: "Organizer",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super Admin",
}

function hasRequiredRole(userRole: string | undefined, requiredRole: string): boolean {
  if (!userRole) return false
  return (roleHierarchy[userRole] ?? -1) >= (roleHierarchy[requiredRole] ?? 99)
}

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  destructive?: boolean
  requiredRole?: string
}

interface NavSection {
  title: string
  items: NavItem[]
}

const navSections: NavSection[] = [
  {
    title: "Main",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard, requiredRole: "STUDENT" },
      { href: "/dashboard/tournaments", label: "Tournaments", icon: Trophy, requiredRole: "STUDENT" },
      { href: "/dashboard/matches", label: "Matches", icon: Calendar, requiredRole: "STUDENT" },
      { href: "/dashboard/teams", label: "Teams", icon: Users, requiredRole: "STUDENT" },
    ],
  },
  {
    title: "Management",
    items: [
      { href: "/dashboard/registrations", label: "Registrations", icon: ClipboardList, requiredRole: "ORGANIZER" },
      { href: "/dashboard/results", label: "Results", icon: BarChart3, requiredRole: "ORGANIZER" },
      { href: "/dashboard/standings", label: "Standings", icon: Trophy, requiredRole: "ORGANIZER" },
      { href: "/dashboard/announcements", label: "Announcements", icon: Megaphone, requiredRole: "ORGANIZER" },
    ],
  },
  {
    title: "Administration",
    items: [
      { href: "/dashboard/users", label: "Users", icon: ShieldCheck, requiredRole: "SUPER_ADMIN" },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/dashboard/notifications", label: "Notifications", icon: Bell, requiredRole: "STUDENT" },
      { href: "/dashboard/profile", label: "Profile", icon: User, requiredRole: "STUDENT" },
      { href: "/dashboard/settings", label: "Settings", icon: Settings, requiredRole: "STUDENT" },
    ],
  },
]

function isItemActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard"
  return pathname === href || pathname.startsWith(href + "/")
}

interface AppSidebarProps {
  userRole?: string
  userName?: string | null
  userEmail?: string | null
  mobileOpen: boolean
  onMobileClose: () => void
  collapsed: boolean
  onToggleCollapse: () => void
}

export function AppSidebar({
  userRole,
  userName,
  userEmail,
  mobileOpen,
  onMobileClose,
  collapsed,
  onToggleCollapse,
}: AppSidebarProps) {
  const pathname = usePathname()
  const roleLabel = roleLabels[userRole || "STUDENT"] || "Student"
  const initials = (userName || userEmail || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onMobileClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-white/10 bg-[var(--rail)] transition-all duration-300",
          "lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          collapsed ? "lg:w-20" : "lg:w-64"
        )}
        aria-label="Dashboard navigation"
      >
        {/* Brand */}
        <div className={cn("flex h-16 shrink-0 items-center border-b border-white/10 px-4", collapsed && "lg:justify-center lg:px-2")}>
          <Link href="/dashboard" className="flex items-center gap-2.5" aria-label="TEVRA Dashboard">
            <img src="/logo.png" alt="TEVRA Logo" className="h-8 w-8 object-contain" />
            <span className={cn("font-heading text-base font-bold tracking-tight text-white", collapsed && "lg:hidden")}>
              TEVRA
            </span>
          </Link>
          <button
            type="button"
            className="ml-auto rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={onMobileClose}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Desktop collapse toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="absolute -right-3 top-20 hidden h-6 w-6 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] shadow-md transition-colors hover:text-[var(--ready)] lg:flex"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
        >
          {collapsed ? (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        {/* User card */}
        <div className={cn("mx-3 mt-4 rounded-xl border border-white/10 bg-white/5 p-3", collapsed && "lg:mx-2 lg:p-2")}>
          <div className={cn("flex items-center gap-3", collapsed && "lg:justify-center")}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--ready)] text-xs font-bold text-white">
              {initials}
            </div>
            <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
              <p className="truncate text-sm font-semibold text-white">{userName || "User"}</p>
              <p className="truncate text-[11px] font-mono uppercase tracking-wider text-[var(--ready)]">
                {roleLabel}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Sidebar navigation">
          {navSections.map((section) => {
            const visibleItems = section.items.filter(
              (item) => !item.requiredRole || hasRequiredRole(userRole, item.requiredRole)
            )
            if (visibleItems.length === 0) return null

            return (
              <div key={section.title} className="space-y-1">
                <h3
                  className={cn(
                    "px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40",
                    collapsed && "lg:hidden"
                  )}
                >
                  {section.title}
                </h3>
                {visibleItems.map((item) => {
                  const active = isItemActive(pathname, item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        collapsed && "lg:justify-center lg:px-2",
                        active
                          ? "bg-[var(--ready-10)] text-[var(--ready)]"
                          : "text-white/65 hover:bg-white/5 hover:text-white"
                      )}
                      title={item.label}
                      aria-label={item.label}
                      aria-current={active ? "page" : undefined}
                    >
                      <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span className={cn("truncate", collapsed && "lg:hidden")}>{item.label}</span>
                    </Link>
                  )
                })}
              </div>
            )
          })}
        </nav>

        {/* Footer / sign out */}
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--blocked)] transition-colors hover:bg-[var(--blocked-10)]",
              collapsed && "lg:justify-center lg:px-2"
            )}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className={cn(collapsed && "lg:hidden")}>Sign out</span>
          </button>
          <p className={cn("pt-2 text-center text-[10px] font-mono uppercase tracking-wider text-white/30", collapsed && "lg:hidden")}>
            TEVRA v1.0.0
          </p>
        </div>
      </aside>
    </>
  )
}
