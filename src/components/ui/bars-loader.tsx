// From Uiverse.io by david-mohseni - https://uiverse.io/david-mohseni/yellow-cat-24
// MIT License, Copyright (c) david-mohseni (David Mohseni)

"use client"

import { cn } from "@/lib/utils"

export function BarsLoader({ className }: { className?: string }) {
  return (
    <div className={cn("tevra-bars-loader", className)} aria-hidden="true">
      {Array.from({ length: 12 }).map((_, index) => (
        <div key={index} className={`tevra-bar${index + 1}`} />
      ))}
    </div>
  )
}
