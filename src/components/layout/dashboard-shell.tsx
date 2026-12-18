"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { Bell, LogOut, Menu } from "lucide-react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { cn } from "@/lib/utils"
import type { SessionUser } from "@/lib/session"

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/tournaments": "Tournaments",
  "/dashboard/matches": "Matches",
  "/dashboard/teams": "Teams",
  "/dashboard/registrations": "Registrations",
  "/dashboard/results": "Results",
  "/dashboard/standings": "Standings",
  "/dashboard/announcements": "Announcements",
  "/dashboard/users": "Users",
  "/dashboard/notifications": "Notifications",
  "/dashboard/profile": "Profile",
  "/dashboard/settings": "Settings",
}

function getPageTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname]
  const match = Object.keys(pageTitles)
    .filter((key) => key !== "/dashboard" && pathname.startsWith(key + "/"))
    .sort((a, b) => b.length - a.length)[0]
  if (match) {
    const suffix = pathname.slice(match.length + 1).split("/")[0]
    if (suffix === "new") return `New ${pageTitles[match].replace(/s$/, "")}`
    if (suffix === "edit") return `Edit ${pageTitles[match].replace(/s$/, "")}`
  }
  return "Dashboard"
}

const roleLabels: Record<string, string> = {
  STUDENT: "Student",
  ORGANIZER: "Organizer",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super Admin",
}

export function DashboardShell({
  user,
  children,
}: {
  user: SessionUser
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [collapsed, setCollapsed] = React.useState(false)

  React.useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const initials = (user.name || user.email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const roleLabel = roleLabels[user.role] || "Student"

  return (
    <div className="min-h-screen bg-[var(--bgsunk)]">
      <AppSidebar
        userRole={user.role}
        userName={user.name}
        userEmail={user.email}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((value) => !value)}
      />

      <div
        className={cn(
          "flex min-h-screen min-w-0 flex-col transition-[padding] duration-300",
          collapsed ? "lg:pl-20" : "lg:pl-64"
        )}
      >
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bgsunk)] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Dashboard
              </p>
              <h1 className="truncate font-heading text-lg font-bold leading-tight text-[var(--text-primary)]">
                {getPageTitle(pathname)}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard/notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bgsunk)] hover:text-[var(--text-primary)]"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </Link>

            <div className="hidden items-center gap-3 border-l border-[var(--border)] pl-3 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ready)] text-xs font-bold text-white">
                {initials}
              </div>
              <div className="leading-tight">
                <p className="max-w-[160px] truncate text-sm font-semibold text-[var(--text-primary)]">
                  {user.name || "User"}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  {roleLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--blocked-10)] hover:text-[var(--blocked)]"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="min-w-0 flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
