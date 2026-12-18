import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

export type StatusVariant =
  | "ready"
  | "waiting"
  | "blocked"
  | "info"
  | "warn"
  | "text-muted"
  | "muted"

interface StatusChipProps {
  status?: StatusVariant
  label?: string
  className?: string
  showDot?: boolean
  size?: "sm" | "md" | "lg"
  icon?: ReactNode
  variant?: StatusVariant
  children?: ReactNode
}

export function StatusChip({
  status,
  label,
  className,
  showDot = true,
  size = "md",
  icon,
  variant,
  children,
}: StatusChipProps) {
  const resolvedVariant: StatusVariant = variant ?? status ?? "info"

  const getLabel = (status: StatusVariant) => {
    const labels: Record<StatusVariant, string> = {
      ready: "Ready",
      waiting: "Waiting",
      blocked: "Blocked",
      info: "Info",
      warn: "Warn",
      "text-muted": "Muted",
      muted: "Muted",
    }
    return label ?? labels[status]
  }

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px] gap-1.5",
    md: "px-2.5 py-1 text-[11px] gap-2",
    lg: "px-4 py-1.5 text-[12px] gap-2",
  }

  const dotSizes = {
    sm: "w-[5px] h-[5px]",
    md: "w-[7px] h-[7px]",
    lg: "w-[8px] h-[8px]",
  }

  const heights = {
    sm: "h-[18px]",
    md: "h-[24px]",
    lg: "h-[28px]",
  }

  const baseClasses = "inline-flex items-center rounded-[var(--radius-pill)] font-mono uppercase tracking-[0.08em]"
  const dotClasses = "rounded-full flex-shrink-0"

  const variants: Record<StatusVariant, { bg: string; text: string; dot: string }> = {
    ready: {
      bg: "var(--ready-soft)",
      text: "var(--ready-text)",
      dot: "var(--ready)",
    },
    waiting: {
      bg: "var(--waiting-soft)",
      text: "var(--waiting-text)",
      dot: "var(--waiting)",
    },
    blocked: {
      bg: "var(--blocked-soft)",
      text: "var(--blocked-text)",
      dot: "var(--blocked)",
    },
    info: {
      bg: "var(--info-soft)",
      text: "var(--info-text)",
      dot: "var(--info)",
    },
    warn: {
      bg: "var(--warn-soft)",
      text: "var(--warn-text)",
      dot: "var(--warn)",
    },
    "text-muted": {
      bg: "var(--bgsunk)",
      text: "var(--text-muted)",
      dot: "var(--text-muted)",
    },
    muted: {
      bg: "var(--bgsunk)",
      text: "var(--text-muted)",
      dot: "var(--text-muted)",
    },
  }

  const resolved = variants[resolvedVariant] ?? variants.info

  return (
    <span
      className={cn(baseClasses, sizeClasses[size], heights[size], className)}
      style={{ backgroundColor: resolved.bg, color: resolved.text }}
    >
      {icon && <span className="flex items-center">{icon}</span>}
      {showDot && !icon && <span className={cn(dotClasses, dotSizes[size])} style={{ backgroundColor: resolved.dot }} aria-hidden="true" />}
      {getLabel(resolvedVariant)}
      {children}
    </span>
  )
}

export function StatusDot({ status, size = "md" }: { status: StatusVariant; size?: "sm" | "md" | "lg" }) {
  const colors: Record<StatusVariant, string> = {
    ready: "var(--ready)",
    waiting: "var(--waiting)",
    blocked: "var(--blocked)",
    info: "var(--info)",
    warn: "var(--warn)",
    "text-muted": "var(--text-muted)",
    muted: "var(--text-muted)",
  }

  const dotSizes = {
    sm: "w-[5px] h-[5px]",
    md: "w-[7px] h-[7px]",
    lg: "w-[8px] h-[8px]",
  }

  return (
    <span
      className={cn("rounded-full flex-shrink-0", dotSizes[size])}
      style={{ backgroundColor: colors[status] ?? "var(--info)" }}
      aria-hidden="true"
    />
  )
}