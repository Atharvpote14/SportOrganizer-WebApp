"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { AlertCircle, CheckCircle2, X } from "lucide-react"
import { dismissToast, useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

export function Toaster() {
  const { toasts } = useToast()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return createPortal(
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[var(--z-toast)] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((item) => {
        const isError = item.variant === "destructive"
        return (
          <div
            key={item.id}
            role={isError ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-[var(--radius-md)] border bg-[var(--surface)] p-4 shadow-[var(--shadow-xl)] animate-slide-up",
              isError ? "border-[var(--blocked)]" : "border-[var(--ready)]"
            )}
          >
            {isError ? (
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--blocked)]"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ready)]"
                aria-hidden="true"
              />
            )}
            <div className="min-w-0 flex-1">
              {item.title && (
                <p className="font-heading text-sm font-semibold text-[var(--text-primary)] break-words">
                  {item.title}
                </p>
              )}
              {item.description && (
                <p className="mt-0.5 text-sm leading-snug text-[var(--text-secondary)] break-words">
                  {item.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bgsunk)] hover:text-[var(--text-primary)]"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>,
    document.body
  )
}
