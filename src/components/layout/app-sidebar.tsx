"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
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
  Menu,
  X,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"

// Define roles and their hierarchy
const ROLES = {
  STUDENT: "STUDENT",
  ORGANIZER: "ORGANIZER",
  ADMIN: "ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
}

const roleHierarchy = {
  [ROLES.STUDENT]: 0,
  [ROLES.ORGANIZER]: 1,
  [ROLES.ADMIN]: 2,
  [ROLES.SUPER_ADMIN]: 3,
}

function hasRequiredRole(userRole: string | undefined, requiredRole: string): boolean {
  if (!userRole) return false;
  return roleHierarchy[userRole as keyof typeof roleHierarchy] >= roleHierarchy[requiredRole as keyof typeof roleHierarchy];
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
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard, requiredRole: ROLES.STUDENT },
      { href: "/dashboard/tournaments", label: "Tournaments", icon: Trophy, requiredRole: ROLES.STUDENT },
      { href: "/dashboard/matches", label: "Matches", icon: Calendar, requiredRole: ROLES.STUDENT },
      { href: "/dashboard/teams", label: "Teams", icon: Users, requiredRole: ROLES.STUDENT },
    ],
  },
  {
    title: "Management",
    items: [
      { href: "/dashboard/registrations", label: "Registrations", icon: ClipboardList, requiredRole: ROLES.ORGANIZER },
      { href: "/dashboard/results", label: "Results", icon: BarChart3, requiredRole: ROLES.ORGANIZER },
      { href: "/dashboard/standings", label: "Standings", icon: Trophy, requiredRole: ROLES.ORGANIZER },
      { href: "/dashboard/announcements", label: "Announcements", icon: Megaphone, requiredRole: ROLES.ORGANIZER },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/dashboard/notifications", label: "Notifications", icon: Bell, requiredRole: ROLES.STUDENT },
      { href: "/dashboard/profile", label: "Profile", icon: User, requiredRole: ROLES.STUDENT },
      { href: "/dashboard/settings", label: "Settings", icon: Settings, requiredRole: ROLES.STUDENT },
      { href: "/logout", label: "Sign out", icon: LogOut, destructive: true, requiredRole: ROLES.STUDENT },
    ],
  },
]

function NavItemComponent({ item, isActive }: { item: NavItem; isActive: boolean }) {
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-[var(--ready-10)] text-[var(--ready)] border-l-2 border-[var(--ready)]"
          : item.destructive
          ? "text-[var(--blocked)] hover:bg-[var(--blocked-10)]"
          : "text-[var(--text-muted)] hover:text-white",
      )}
      title={item.label}
      aria-label={item.label}
    >
      <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="truncate">{item.label}</span>
    </Link>
  )
}

function NavSectionComponent({ section, userRole }: { section: NavSection; userRole: string | undefined }) {
  const pathname = usePathname()

  const visibleItems = section.items.filter(item => {
    if (!item.requiredRole) return true;
    return hasRequiredRole(userRole, item.requiredRole);
  });

  if (visibleItems.length === 0) return null;

  return (
    <div className="space-y-1">
      <h3 className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        {section.title}
      </h3>
      {visibleItems.map((item) => (
        <NavItemComponent
          key={item.href}
          item={item}
          isActive={pathname.startsWith(item.href)}
        />
      ))}
    </div>
  )
}

export function AppSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const pathname = usePathname()
  const { data: session } = useSession()
  const userRole = (session?.user as any)?.role

  React.useEffect(() => {
    setIsCollapsed(false)
  }, [pathname])

  return (
    <>
      <button
        type="button"
        className="fixed top-16 left-4 z-50 h-10 w-10 rounded-lg bg-[var(--rail)] shadow-lg border border-[var(--border)] items-center justify-center md:hidden"
        onClick={() => setIsCollapsed(true)}
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {false && (
        <div
          className="fixed inset-0 z-40 bg-[var(--rail-80)] backdrop-blur-sm md:hidden"
          onClick={() => setIsCollapsed(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed top-16 left-0 z-50 h-[calc(100vh-4rem)] border-r bg-[var(--rail)] transition-all duration-300 flex flex-col",
          "md:translate-x-0",
          isCollapsed ? "translate-x-0 w-64" : "-translate-x-full w-64",
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-14 items-center justify-between px-4 border-b border-[var(--border)]">
          <Link href="/dashboard" className="flex items-center gap-2" aria-label="TEVRA Dashboard">
            <img src="/logo.png" alt="TEVRA Logo" className="h-8 w-8 object-contain" />
            {!isCollapsed && (
              <span className="text-base font-bold tracking-tight text-white">
                TEVRA
              </span>
            )}
          </Link>
          {!isCollapsed && (
            <button
              type="button"
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--ready-10)] hover:text-[var(--ready)] transition-colors"
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!isCollapsed}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Sidebar navigation">
          {navSections.map((section) => (
            <NavSectionComponent key={section.title} section={section} userRole={userRole} />
          ))}
        </nav>

        {!isCollapsed && (
          <div className="border-t p-4 border-[var(--border)]">
            <div className="text-xs text-center text-[var(--text-muted)]">
              TEVRA v1.0.0
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
