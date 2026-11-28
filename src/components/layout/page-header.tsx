"use client"

import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
  eyebrow?: string
}

export function PageHeader({
  title,
  description,
  action,
  className,
  eyebrow,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div>
        {eyebrow && (
          <span className="eyebrow mb-3 block">{eyebrow}</span>
        )}
        <h1 className="heading-3">{title}</h1>
        {description && (
          <p className="mt-2 body-base">
            {description}
          </p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-3">{action}</div>}
    </div>
  )
}