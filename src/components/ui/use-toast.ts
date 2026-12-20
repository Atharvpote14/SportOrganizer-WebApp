"use client"

import * as React from "react"

export type ToastVariant = "default" | "destructive"

export interface ToastItem {
  id: string
  title?: string
  description?: string
  variant: ToastVariant
}

interface ToastOptions {
  title?: string
  description?: string
  variant?: ToastVariant
}

const TOAST_DURATION = 4500
const MAX_TOASTS = 4

let toastItems: ToastItem[] = []
const listeners = new Set<() => void>()
let toastCount = 0

function emit() {
  for (const listener of listeners) listener()
}

export function dismissToast(id: string) {
  const next = toastItems.filter((item) => item.id !== id)
  if (next.length === toastItems.length) return
  toastItems = next
  emit()
}

export function toast({ title, description, variant = "default" }: ToastOptions) {
  toastCount += 1
  const id = `tevra-toast-${Date.now()}-${toastCount}`
  toastItems = [...toastItems.slice(-(MAX_TOASTS - 1)), { id, title, description, variant }]
  emit()

  if (typeof window !== "undefined") {
    window.setTimeout(() => dismissToast(id), TOAST_DURATION)
  }

  return { id, dismiss: () => dismissToast(id) }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useToast() {
  const items = React.useSyncExternalStore(
    subscribe,
    () => toastItems,
    () => toastItems
  )
  return { toasts: items, toast, dismiss: dismissToast }
}
