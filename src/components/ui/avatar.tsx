import * as React from "react"
import { cn } from "@/lib/utils"

export function Avatar({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted", className)}>
      {children}
    </div>
  )
}

export function AvatarImage({ src, alt }: { src?: string; alt?: string }) {
  return <img src={src || ""} alt={alt || ""} className="aspect-square h-full w-full object-cover" />
}

export function AvatarFallback({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex h-full w-full items-center justify-center rounded-full bg-muted text-muted-foreground font-medium text-sm", className)}>
      {children}
    </div>
  )
}
