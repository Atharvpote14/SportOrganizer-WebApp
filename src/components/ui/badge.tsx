"use client"

import { cn } from "@/lib/utils"

type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "success" | "waiting" | "blocked" | "info"

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: "inline-flex items-center rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  secondary: "inline-flex items-center rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bgsunk)] hover:text-[var(--text-primary)]",
  destructive: "inline-flex items-center rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold text-[var(--blocked)] hover:bg-[var(--blocked-soft)]",
  outline: "inline-flex items-center rounded-[var(--radius-pill)] border-2 border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--ready)] hover:text-[var(--ready)]",
  success: "inline-flex items-center rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold text-[var(--ready-text)]",
  waiting: "inline-flex items-center rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold text-[var(--waiting-text)]",
  blocked: "inline-flex items-center rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold text-[var(--blocked-text)]",
  info: "inline-flex items-center rounded-[var(--radius-pill)] border px-2.5 py-0.5 text-xs font-semibold text-[var(--info-text)]",
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants[variant], className)} {...props} />
  )
}

export { Badge, badgeVariants }