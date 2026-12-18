"use client"

import { useEffect } from "react"
import { signOut } from "next-auth/react"

export default function LogoutPage() {
  useEffect(() => {
    signOut({ callbackUrl: "/" })
  }, [])

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-[var(--bgsunk)]">
      <p className="text-[var(--text-muted)]">Signing out...</p>
    </div>
  )
}
