"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { signIn, useSession } from "next-auth/react"

const navLinks = [
  { href: "/tournaments", label: "Tournaments" },
  { href: "/teams", label: "Teams" },
  { href: "/matches", label: "Live Scores" },
]

function SignedInUser({
  name,
  email,
  image,
}: {
  name: string | null
  email: string | null
  image: string | null
}) {
  const displayName = name || email || "User"
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <Link
      href="/dashboard"
      title={`Signed in as ${displayName}`}
      aria-label={`Signed in as ${displayName}. Open dashboard`}
      className="flex items-center gap-2 rounded-[var(--radius-pill)] border border-white/15 bg-white/10 py-1 pl-1 pr-3 transition-colors hover:bg-white/20"
    >
      <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[var(--ready)] text-xs font-bold text-white">
        {image ? (
          <img src={image} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          initials
        )}
        <span
          className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[var(--rail)] bg-[var(--ready)]"
          aria-hidden="true"
        />
      </span>
      <span className="hidden max-w-[140px] truncate text-sm font-medium text-white sm:inline">
        {displayName}
      </span>
    </Link>
  )
}

export function AppHeader() {
  const [scrolled, setScrolled] = React.useState(false)
  const pathname = usePathname()
  const { data: session } = useSession()

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const headerHeight = scrolled ? "h-16" : "h-20"

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-[var(--z-sticky)]",
        "bg-[var(--rail-95)] backdrop-blur-xl border-b border-white/10",
        "transition-all duration-[var(--duration-normal)] ease-[var(--ease-smooth)]",
        headerHeight
      )}
      role="banner"
    >
      <div className="container flex items-center justify-between h-full">
        {/* Left: Logo */}
        <Link href="/" className="flex items-center gap-3" aria-label="TEVRA Home">
          <img src="/logo.png" alt="TEVRA Logo" className="w-10 h-10 object-contain" />
          <span className="font-heading font-black text-xl tracking-tight text-white hidden sm:inline">
            TEVRA
          </span>
        </Link>

        {/* Center: Navigation links - DM Mono, small */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href))
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative px-4 py-2 text-sm font-mono uppercase tracking-[0.08em] transition-colors",
                  "rounded-[var(--radius-sm)]",
                  active
                    ? "text-[var(--ready)]"
                    : "text-[var(--text-muted)] hover:text-white"
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[var(--ready)]" aria-hidden="true" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Right: auth actions */}
        <div className="flex items-center gap-2">
          {session ? (
            <>
              <Link
                href="/dashboard"
                className="btn-ghost text-white/90 hover:bg-white/10 hover:text-white"
              >
                Dashboard
              </Link>
              <SignedInUser
                name={session.user?.name || null}
                email={session.user?.email || null}
                image={session.user?.image || null}
              />
            </>
          ) : (
            <>
              <button
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                className="btn-ghost text-white/90 hover:bg-white/10 hover:text-white"
              >
                Sign in
              </button>
              <Link href="/signup" className="btn-primary">
                Start
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
