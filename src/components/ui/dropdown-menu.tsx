import * as React from "react"
import { cn } from "@/lib/utils"

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  return <div className="relative inline-block">{children}</div>
}

export function DropdownMenuTrigger({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div onClick={() => setOpen(!open)} className="inline-block cursor-pointer">
      {children}
    </div>
  )
}

export function DropdownMenuContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("absolute right-0 mt-2 w-48 rounded-md border border-[var(--border)] bg-[var(--background)] p-1 shadow-md z-50", className)}>
      {children}
    </div>
  )
}

export function DropdownMenuItem({ children, onClick, className, asChild }: { children: React.ReactNode; onClick?: () => void; className?: string; asChild?: boolean }) {
  return (
    <div
      onClick={onClick}
      className={cn("flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground", className)}
    >
      {children}
    </div>
  )
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div className={cn("-mx-1 my-1 h-px bg-muted", className)} />
}

export function DropdownMenuLabel({ children }: { children: React.ReactNode }) {
  return <div className="px-2 py-1.5 text-sm font-semibold">{children}</div>
}
