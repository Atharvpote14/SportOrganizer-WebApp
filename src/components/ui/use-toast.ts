"use client"

import * as React from "react"

export function toast({
  title,
  description,
  variant = "default",
}: {
  title?: string
  description?: string
  variant?: "default" | "destructive"
}) {
  // Simple toast fallback implementation
  console.log(`[Toast] ${title}: ${description} (${variant})`)
}
