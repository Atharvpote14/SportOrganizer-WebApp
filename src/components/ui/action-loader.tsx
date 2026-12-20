"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { BarsLoader } from "@/components/ui/bars-loader"

/**
 * Full-screen blocking loader for server actions (create, delete, save).
 * Uses the bars loader from Uiverse.io (see bars-loader.tsx for credit).
 */
export function ActionLoader({
  show,
  message = "Please wait...",
}: {
  show: boolean
  message?: string
}) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!show || !mounted) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex min-w-[220px] max-w-sm flex-col items-center gap-4 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface)] px-8 py-6 text-center shadow-[var(--shadow-xl)]">
        <BarsLoader />
        <p className="font-heading text-sm font-semibold text-[var(--text-primary)]">{message}</p>
      </div>
    </div>,
    document.body
  )
}
