"use client"

import { PageHeader } from "@/components/layout/page-header"
import TournamentCard from "@/components/features/tournaments/tournament-card"
import type { TournamentCardProps } from "@/components/features/tournaments/tournament-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import Link from "next/link"

const tournaments: TournamentCardProps['tournament'][] = [
  {
    id: "1",
    name: "Inter-College Football Championship",
    sportName: "Football",
    status: "published",
    startDate: "2025-03-15",
    endDate: "2025-03-20",
    location: "Main Stadium",
    maxTeams: 16,
    registeredTeams: 12,
  },
  {
    id: "2",
    name: "Basketball League 2025",
    sportName: "Basketball",
    status: "published",
    startDate: "2025-04-01",
    endDate: "2025-04-10",
    location: "Sports Complex",
    maxTeams: 10,
    registeredTeams: 8,
  },
  {
    id: "3",
    name: "Cricket Premier Cup",
    sportName: "Cricket",
    status: "registration_closed",
    startDate: "2025-04-15",
    endDate: "2025-04-25",
    location: "Cricket Ground",
    maxTeams: 16,
    registeredTeams: 16,
  },
  {
    id: "4",
    name: "Volleyball Summer Cup",
    sportName: "Volleyball",
    status: "draft",
    startDate: "2025-05-01",
    endDate: "2025-05-10",
    location: "Indoor Arena",
    maxTeams: 8,
    registeredTeams: 0,
  },
  {
    id: "5",
    name: "Tennis Open 2025",
    sportName: "Tennis",
    status: "published",
    startDate: "2025-06-15",
    endDate: "2025-06-25",
    location: "Tennis Center",
    maxTeams: 32,
    registeredTeams: 24,
  },
  {
    id: "6",
    name: "Badminton Championship",
    sportName: "Badminton",
    status: "published",
    startDate: "2025-07-01",
    endDate: "2025-07-07",
    location: "Sports Hall",
    maxTeams: 16,
    registeredTeams: 14,
  },
]

export default function TournamentsPage() {
  return (
    <div className="section bg-[var(--bgsunk)]">
      <div className="container">
      <PageHeader
        title="Tournaments"
        description="Discover and join sports tournaments"
        eyebrow="Browse"
        action={
          <Button asChild>
            <Link href="/tournaments/new">Create Tournament</Link>
          </Button>
        }
      />

      <div className="mb-10">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" aria-hidden="true" />
          <Input
            type="search"
            placeholder="Search tournaments..."
            className="pl-12"
            aria-label="Search tournaments"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {tournaments.map((tournament) => (
          <TournamentCard key={tournament.id} tournament={tournament} />
        ))}
      </div>
      </div>
    </div>
  )
}