"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { AppHeader } from "@/components/layout/app-header"
import { AppFooter } from "@/components/layout/app-footer"

/**
 * Public pages get the marketing header and footer.
 * Dashboard pages get a full-screen app shell from the dashboard layout.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isDashboard = pathname?.startsWith("/dashboard")

  if (isDashboard) {
    return <div className="min-h-screen bg-[var(--bgsunk)]">{children}</div>
  }

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1 w-full min-w-0 pt-20">{children}</main>
      <AppFooter />
    </div>
  )
}
