"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

interface AlertDialogContextValue {
  open: boolean
  setOpen: (open: boolean) => void
}

const AlertDialogContext = React.createContext<AlertDialogContextValue | null>(null)

function useAlertDialog(): AlertDialogContextValue {
  const ctx = React.useContext(AlertDialogContext)
  if (!ctx) throw new Error("AlertDialog components must be used inside <AlertDialog>")
  return ctx
}

export function AlertDialog({
  open,
  onOpenChange,
  children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const value = React.useMemo(() => ({ open: isOpen, setOpen }), [isOpen, setOpen])

  return <AlertDialogContext.Provider value={value}>{children}</AlertDialogContext.Provider>
}

export function AlertDialogTrigger({
  asChild,
  children,
  onClick,
}: {
  asChild?: boolean
  children: React.ReactNode
  onClick?: () => void
}) {
  const { setOpen } = useAlertDialog()

  const handleClick = () => {
    onClick?.()
    setOpen(true)
  }

  if (asChild && React.isValidElement(children)) {
    return <Slot onClick={handleClick}>{children}</Slot>
  }

  return (
    <span onClick={handleClick} className="inline-block cursor-pointer">
      {children}
    </span>
  )
}

export function AlertDialogContent({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const { open, setOpen } = useAlertDialog()
  const dialogRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    dialogRef.current?.focus()
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open, setOpen])

  if (!open || typeof document === "undefined") return null

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4",
        className
      )}
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false)
      }}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        tabIndex={-1}
        className="w-full max-w-lg space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface)] p-6 text-[var(--text-primary)] shadow-[var(--shadow-xl)] focus:outline-none"
      >
        {children}
      </div>
    </div>,
    document.body
  )
}

export function AlertDialogHeader({ children }: { children: React.ReactNode }) {
  return <div className="space-y-2">{children}</div>
}

export function AlertDialogTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-heading text-lg font-bold text-[var(--text-primary)] break-words">
      {children}
    </h2>
  )
}

export function AlertDialogDescription({ children }: { children: React.ReactNode }) {
  return <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{children}</p>
}

export function AlertDialogFooter({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col-reverse gap-2 pt-4 sm:flex-row sm:justify-end">{children}</div>
}

export function AlertDialogCancel({
  children,
  onClick,
}: {
  children: React.ReactNode
  onClick?: () => void
}) {
  const { setOpen } = useAlertDialog()

  return (
    <button
      type="button"
      onClick={() => {
        onClick?.()
        setOpen(false)
      }}
      className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-transparent px-5 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bgsunk)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ready)]"
    >
      {children}
    </button>
  )
}

export function AlertDialogAction({
  children,
  onClick,
  className,
  disabled,
}: {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  disabled?: boolean
}) {
  const { setOpen } = useAlertDialog()

  return (
    <button
      type="button"
      onClick={() => {
        onClick?.()
        setOpen(false)
      }}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--blocked)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--blocked-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ready)] disabled:pointer-events-none disabled:opacity-50",
        className
      )}
    >
      {children}
    </button>
  )
}
