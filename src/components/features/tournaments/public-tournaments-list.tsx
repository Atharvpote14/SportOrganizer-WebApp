"use client"

import * as React from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import { PageHeader } from "@/components/layout/page-header"
import TournamentCard from "@/components/features/tournaments/tournament-card"
import type { TournamentCardProps } from "@/components/features/tournaments/tournament-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function PublicTournamentsList({
  tournaments,
}: {
  tournaments: TournamentCardProps["tournament"][]
}) {
  const [searchQuery, setSearchQuery] = React.useState("")

  const query = searchQuery.trim().toLowerCase()
  const filtered = tournaments.filter((t) => {
    if (!query) return true
    return (
      t.name.toLowerCase().includes(query) ||
      t.sportName.toLowerCase().includes(query) ||
      (t.location ?? "").toLowerCase().includes(query)
    )
  })

  return (
    <div className="section bg-[var(--bgsunk)]">
      <div className="container">
        <PageHeader
          title="Tournaments"
          description="Discover and join sports tournaments"
          eyebrow="Browse"
          action={
            <Button asChild>
              <Link href="/dashboard/tournaments/new">Create Tournament</Link>
            </Button>
          }
        />

        <div className="mb-10">
          <div className="relative max-w-md">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Search tournaments..."
              className="pl-12"
              aria-label="Search tournaments"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="body-sm text-[var(--text-muted)]">
            {tournaments.length === 0
              ? "No tournaments are published yet. Check back soon."
              : "No tournaments match your search."}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
