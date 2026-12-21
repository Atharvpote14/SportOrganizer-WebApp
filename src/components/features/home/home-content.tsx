"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Search,
  ClipboardList,
  Calendar,
  Play,
  BarChart3,
  Users,
  Megaphone,
  ShieldCheck,
  Target,
  Flag,
  MapPin,
  Clock,
  Zap,
  Trophy,
  ArrowRight,
  Shield,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardTitle } from "@/components/ui/card"
import TournamentCard from "@/components/features/tournaments/tournament-card"
import type { TournamentCardProps } from "@/components/features/tournaments/tournament-card"
import { MatchScoreCard } from "@/components/features/matches/match-score-card"
import type { MatchScoreCardData } from "@/lib/matches"
import { PageHeader } from "@/components/layout/page-header"
import { StatusChip } from "@/components/ui/status-chip"
import { RotatingRoleRing } from "@/components/ui/rotating-role-ring"
import { cn } from "@/lib/utils"

export type HomeTournament = TournamentCardProps["tournament"]

const features = [
  {
    icon: Trophy,
    title: "Tournament Management",
    description: "Create, publish, and manage tournaments end-to-end — from registration to final results.",
  },
  {
    icon: Users,
    title: "Team Organization",
    description: "Build rosters, invite members, and keep team details organized in one place.",
  },
  {
    icon: Calendar,
    title: "Match Scheduling",
    description: "Schedule fixtures, track statuses, and publish results with clear scoreboards.",
  },
  {
    icon: BarChart3,
    title: "Standings & Stats",
    description: "Automatic standings and statistics keep every team and fan up to date.",
  },
]

const sports = [
  "Football",
  "Basketball",
  "Cricket",
  "Volleyball",
  "Tennis",
  "Badminton",
  "Hockey",
  "Table Tennis",
]

const timelineSteps = [
  { id: 1, label: "Discover", icon: Search, description: "Browse tournaments by sport, date, and location" },
  { id: 2, label: "Register", icon: ClipboardList, description: "Submit your team for open competitions" },
  { id: 3, label: "Schedule", icon: Calendar, description: "Fixtures generated automatically" },
  { id: 4, label: "Compete", icon: Play, description: "Track live scores and standings" },
  { id: 5, label: "Analyze", icon: BarChart3, description: "Review performance with detailed stats" },
]

const roles = [
  { id: "registrar", label: "Registrar", icon: ClipboardList, status: "ready" as const, description: "Manage registrations, approvals, and team rosters" },
  { id: "coach", label: "Coach", icon: Megaphone, status: "waiting" as const, description: "Set lineups, tactics, and player development plans" },
  { id: "guardian", label: "Guardian", icon: ShieldCheck, status: "info" as const, description: "Monitor player safety, attendance, and compliance" },
  { id: "analyst", label: "Analyst", icon: Target, status: "waiting" as const, description: "Access advanced metrics and performance data" },
  { id: "referee", label: "Referee", icon: Flag, status: "blocked" as const, description: "Review assignments, match reports, and availability" },
]

const roleMockups = {
  registrar: (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-heading font-semibold text-[var(--text-primary)]">Registrations</h4>
        <StatusChip status="ready" label="12 pending" size="sm" />
      </div>
      <div className="space-y-2">
        {[
          { team: "Riverside FC", status: "waiting" as const, players: 18 },
          { team: "Lakeview United", status: "ready" as const, players: 22 },
          { team: "Mountain Rangers", status: "ready" as const, players: 20 },
          { team: "Coastal FC", status: "blocked" as const, players: 16 },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-[var(--bgsunk)] rounded-[var(--radius-md)]">
            <div className="w-8 h-8 rounded-[var(--radius-md)] bg-[var(--ready-10)] flex items-center justify-center">
              <Users className="w-4 h-4 text-[var(--ready)]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-mono text-sm font-medium text-[var(--text-primary)]">{item.team}</p>
              <p className="caption text-[var(--text-muted)]">{item.players} players</p>
            </div>
            <StatusChip status={item.status} size="sm" />
          </div>
        ))}
      </div>
    </div>
  ),
  coach: (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-heading font-semibold text-[var(--text-primary)]">Lineup Builder</h4>
        <StatusChip status="waiting" label="Draft" size="sm" />
      </div>
      <div className="aspect-square bg-[var(--pitch)] rounded-[var(--radius-md)] relative">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 300" fill="none">
          <rect width="300" height="300" rx="8" fill="var(--pitch)" />
          <line x1="150" y1="20" x2="150" y2="280" stroke="var(--border)" strokeWidth="2" />
          <circle cx="150" cy="150" r="50" stroke="var(--border)" strokeWidth="2" fill="none" />
          <rect x="20" y="80" width="60" height="140" stroke="var(--border)" strokeWidth="2" fill="none" />
          <rect x="220" y="80" width="60" height="140" stroke="var(--border)" strokeWidth="2" fill="none" />
        </svg>
        {[
          { x: 150, y: 40, role: "GK" },
          { x: 50, y: 100, role: "LB" }, { x: 100, y: 85, role: "CB" }, { x: 200, y: 85, role: "CB" }, { x: 250, y: 100, role: "RB" },
          { x: 80, y: 180, role: "CM" }, { x: 150, y: 165, role: "CDM" }, { x: 220, y: 180, role: "CM" },
          { x: 60, y: 250, role: "LW" }, { x: 150, y: 235, role: "ST" }, { x: 240, y: 250, role: "RW" },
        ].map((pos, i) => (
          <div key={i} className="absolute w-14 h-14 rounded-full bg-[var(--ready)] text-white font-heading font-bold text-xs flex items-center justify-center" style={{ left: pos.x - 7, top: pos.y - 7 }}>
            {pos.role}
          </div>
        ))}
      </div>
    </div>
  ),
  guardian: (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-heading font-semibold text-[var(--text-primary)]">Player Safety</h4>
        <StatusChip status="info" label="All clear" size="sm" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Medical", value: "24", icon: ShieldCheck, color: "var(--ready)" },
          { label: "Attendance", value: "98%", icon: Clock, color: "var(--ready)" },
          { label: "Alerts", value: "0", icon: Flag, color: "var(--blocked)" },
        ].map((item, i) => (
          <div key={i} className="p-4 bg-[var(--bgsunk)] rounded-[var(--radius-md)] text-center">
            <div className="w-10 h-10 rounded-[var(--radius-md)] flex items-center justify-center mx-auto mb-2" style={{ backgroundColor: `color-mix(in srgb, ${item.color} 10%, transparent)` }}>
              <item.icon className="w-5 h-5" style={{ color: item.color }} />
            </div>
            <p className="font-heading font-bold text-2xl text-[var(--text-primary)]">{item.value}</p>
            <p className="caption text-[var(--text-muted)]">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  ),
  analyst: (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-heading font-semibold text-[var(--text-primary)]">Performance Metrics</h4>
        <StatusChip status="waiting" label="Processing" size="sm" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "xG", value: "2.34", unit: "/90" },
          { label: "Pass %", value: "87.2", unit: "%" },
          { label: "Pressures", value: "142", unit: "/match" },
        ].map((item, i) => (
          <div key={i} className="p-4 bg-[var(--bgsunk)] rounded-[var(--radius-md)] text-center">
            <p className="font-heading font-bold text-3xl text-[var(--ready)]">{item.value}</p>
            <p className="caption text-[var(--text-muted)]">{item.label} <span className="font-normal">{item.unit}</span></p>
          </div>
        ))}
      </div>
      <div className="h-32 bg-[var(--bgsunk)] rounded-[var(--radius-md)] flex items-end justify-around gap-1 p-3">
        {[45, 52, 38, 65, 71, 58, 82, 76, 69, 85].map((val, i) => (
          <div key={i} className="flex-1 bg-[var(--ready)] rounded-t-[var(--radius-sm)] transition-all" style={{ height: `${val}%` }} />
        ))}
      </div>
    </div>
  ),
  referee: (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-heading font-semibold text-[var(--text-primary)]">Assignments</h4>
        <StatusChip status="blocked" label="Conflict" size="sm" />
      </div>
      <div className="space-y-2">
        {[
          { match: "Riverside vs Lakeview", date: "Mar 15, 3:00 PM", status: "ready" as const },
          { match: "Mountain vs Coastal", date: "Mar 16, 1:00 PM", status: "blocked" as const },
          { match: "Valley vs Summit", date: "Mar 17, 4:00 PM", status: "waiting" as const },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-[var(--bgsunk)] rounded-[var(--radius-md)]">
            <div className="w-10 h-10 rounded-[var(--radius-md)] bg-[var(--ready-10)] flex items-center justify-center">
              <Flag className="w-5 h-5 text-[var(--ready)]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-mono text-sm font-medium text-[var(--text-primary)]">{item.match}</p>
              <p className="caption text-[var(--text-muted)]">{item.date}</p>
            </div>
            <StatusChip status={item.status} size="sm" />
          </div>
        ))}
      </div>
    </div>
  ),
}

const formationPositions = [
  { x: 50, y: 90, role: "GK", label: "GK" },
  { x: 15, y: 70, role: "LB", label: "LB" },
  { x: 35, y: 65, role: "CB", label: "CB" },
  { x: 65, y: 65, role: "CB", label: "CB" },
  { x: 85, y: 70, role: "RB", label: "RB" },
  { x: 25, y: 48, role: "CM", label: "CM" },
  { x: 50, y: 42, role: "CDM", label: "CDM" },
  { x: 75, y: 48, role: "CM", label: "CM" },
  { x: 20, y: 22, role: "LW", label: "LW" },
  { x: 50, y: 15, role: "ST", label: "ST" },
  { x: 80, y: 22, role: "RW", label: "RW" },
]

const fixtures = [
  { date: "Mar 15", time: "15:00", home: "Riverside FC", away: "Lakeview United", venue: "Main Stadium", status: "ready" as const },
  { date: "Mar 16", time: "13:00", home: "Mountain Rangers", away: "Coastal FC", venue: "Sports Complex", status: "waiting" as const },
  { date: "Mar 17", time: "16:00", home: "Valley United", away: "Summit FC", venue: "Community Field", status: "blocked" as const },
  { date: "Mar 18", time: "14:00", home: "Riverside FC", away: "Mountain Rangers", venue: "Main Stadium", status: "ready" as const },
  { date: "Mar 19", time: "19:00", home: "Lakeview United", away: "Coastal FC", venue: "Sports Complex", status: "waiting" as const },
]

export function HomeContent({
  tournaments,
  liveMatches = [],
  upcomingMatches = [],
}: {
  tournaments: HomeTournament[]
  liveMatches?: MatchScoreCardData[]
  upcomingMatches?: MatchScoreCardData[]
}) {
  const router = useRouter()
  const [heroVisible, setHeroVisible] = React.useState(false)
  const [timelineProgress, setTimelineProgress] = React.useState(0)
  const [activeRole, setActiveRole] = React.useState("registrar")
  const [pitchVisible, setPitchVisible] = React.useState(false)
  const timelineRef = React.useRef<HTMLDivElement>(null)
  const trackRef = React.useRef<HTMLDivElement>(null)
  const pitchRef = React.useRef<HTMLDivElement>(null)
  const rolesRef = React.useRef<HTMLDivElement>(null)
  const phoneRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    setHeroVisible(true)
    setPitchVisible(true)
  }, [])

  // Refresh the server data so the upcoming tournaments stay current.
  React.useEffect(() => {
    const interval = window.setInterval(() => {
      router.refresh()
    }, 15000)
    return () => window.clearInterval(interval)
  }, [router])

  React.useEffect(() => {
    const handleScroll = () => {
      const el = trackRef.current ?? timelineRef.current
      if (el) {
        const rect = el.getBoundingClientRect()
        const viewportHeight = window.innerHeight
        const progress = Math.max(0, Math.min(1, (viewportHeight * 0.9 - rect.top) / (rect.height + viewportHeight * 0.4)))
        setTimelineProgress(progress)
      }
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleRoleChange = (roleId: string) => {
    setActiveRole(roleId)
    if (window.innerWidth < 1024 && phoneRef.current) {
      phoneRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    if (rolesRef.current) {
      const roleElement = rolesRef.current.querySelector(`[data-role="${roleId}"]`)
      if (roleElement) {
        roleElement.scrollIntoView({ behavior: "smooth", block: "nearest" })
      }
    }
  }

  const isStepDone = (index: number) => timelineProgress > index / (timelineSteps.length - 1)

  const renderTimelineStep = (step: (typeof timelineSteps)[number], index: number, mobile = false) => (
    <div key={step.id} className={mobile ? "flex items-start gap-4" : "text-center"}>
      <div className={cn("timeline-step-circle flex-shrink-0", mobile && "max-sm:mx-0 max-sm:mb-0")}>
        {isStepDone(index) ? (
          <step.icon className="w-6 h-6 text-[var(--ready)] animate-pop-in" style={{ animationDelay: `${index * 100}ms` }} aria-hidden="true" />
        ) : (
          <span className="font-mono text-xs font-bold text-[var(--text-muted)]">{index + 1}</span>
        )}
      </div>
      <div className={mobile ? "pt-2" : ""}>
        <h4 className="font-heading font-semibold text-[var(--text-primary)] mb-1">{step.label}</h4>
        <p className="caption text-[var(--text-muted)]">{step.description}</p>
        <StatusChip
          status={isStepDone(index) ? "ready" : "waiting"}
          label={isStepDone(index) ? "Done" : "Pending"}
          className={cn("mt-2", !mobile && "mx-auto")}
          size="sm"
        />
      </div>
    </div>
  )

  return (
    <div className="page-layout">
      {/* Hero Section - Dark Pitch Background */}
      <section className="relative min-h-[calc(100vh-5rem)] min-h-[calc(100svh-5rem)] flex items-center overflow-hidden bg-[var(--rail)]">
        {/* Self-drawing SVG Pitch Background */}
        <svg className="pitch-lines" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true">
          <g transform="translate(0,-50)">
          <path
            d="
                M 80 90
                H 1120
                V 710
                H 80
                Z
                M 600 90
                V 710
                M 686 400
                A 86 86 0 0 1 514 400
                A 86 86 0 0 1 686 400
                M 596 400
                L 604 400
                M 80 210
                H 235
                V 590
                H 80
                Z
                M 965 210
                H 1120
                V 590
                H 965
                Z
                M 80 314
                H 132
                V 486
                H 80
                Z
                M 1068 314
                H 1120
                V 486
                H 1068
                Z
                M 183 396
                L 187 396
                M 183 404
                L 187 404
                M 1013 396
                L 1017 396
                M 1013 404
                L 1017 404
                M 235 331
                A 86 86 0 0 1 235 469
                M 965 331
                A 86 86 0 0 0 965 469
                M 80 100
                A 10 10 0 0 1 90 90
                M 1110 90
                A 10 10 0 0 0 1120 100
                M 80 700
                A 10 10 0 0 0 90 710
                M 1110 710
                A 10 10 0 0 1 1120 700
                M 60 360
                H 80
                V 440
                H 60
                Z
                M 1120 360
                H 1140
                V 440
                H 1120
                Z
              "
              pathLength={1000}
              stroke="#f8fafc"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pitch-line animate-draw"
              style={{ strokeDasharray: 1000, strokeDashoffset: 1000 }}
            />
          </g>
        </svg>

        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Content - Eyebrow, Massive Stacked Headers, 2 Pill Buttons */}
            <div className="text-center lg:text-left text-white">
              <span className="eyebrow inline-block mb-6 animate-fade-in stagger-1" style={{ color: 'var(--volt)' }}>
                <Zap className="w-4 h-4 inline mr-2" aria-hidden="true" />
                One identity, every role
              </span>
              <h1 className="heading-1 mb-6 animate-fade-in stagger-2 text-white">
                One platform.
                <br />
                <span className="text-gradient">Every role.</span>
              </h1>
              <p className="body-lg mb-10 max-w-xl mx-auto lg:mx-0 animate-fade-in stagger-3 text-white/90">
                TEVRA brings registrars, coaches, guardians, analysts, and referees together in one precision-built platform. Switch lenses instantly. See what matters.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-fade-in stagger-4">
                <Button size="lg" className="w-full sm:w-auto px-8 py-4 text-lg" asChild>
                  <Link href="/signup">Get Started Free</Link>
                </Button>
                <Button variant="secondaryInverse" size="lg" className="w-full sm:w-auto px-8 py-4 text-lg" asChild>
                  <Link href="/tournaments">Explore Platform</Link>
                </Button>
              </div>
              <p className="mt-6 caption text-center lg:text-left animate-fade-in stagger-5 text-[var(--text-muted)]">
                No credit card required · Free for teams · SOC2 compliant
              </p>
            </div>

            {/* Right: Rotating Role Ring (Person Lens) */}
            <div className="relative animate-fade-in stagger-3 lg:stagger-4 hidden lg:block">
              <RotatingRoleRing
                roles={roles}
                activeRoleId={activeRole}
                onRoleChange={handleRoleChange}
                size={420}
              />
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-pulse-ring">
          <svg className="w-6 h-6 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </section>

      {/* Live Scores */}
      {(liveMatches.length > 0 || upcomingMatches.length > 0) && (
        <section className="section bg-[var(--bgsunk)]" aria-labelledby="live-scores-heading">
          <div className="container">
            <PageHeader
              title={liveMatches.length > 0 ? "Live Scores" : "Upcoming Matches"}
              description={
                liveMatches.length > 0
                  ? "Scores update by themselves. Open a match to see the full scorecard."
                  : "Next matches on the schedule. Open a match to see the full scorecard."
              }
              action={
                liveMatches.length > 0 ? (
                  <StatusChip status="ready" label={`${liveMatches.length} live now`} size="md" />
                ) : undefined
              }
            />
            {liveMatches.length > 0 && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
                {liveMatches.map((match) => (
                  <MatchScoreCard key={match.id} match={match} />
                ))}
              </div>
            )}
            {upcomingMatches.length > 0 && (
              <div>
                <h3 className="heading-3 mb-4">
                  {liveMatches.length > 0 ? "Next up" : "Scheduled matches"}
                </h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {upcomingMatches.map((match) => (
                    <MatchScoreCard key={match.id} match={match} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Functional Timeline */}
      <section ref={timelineRef} className="section bg-[var(--surface)] relative" aria-labelledby="timeline-heading">
        <div className="container">
          <div className="text-center mb-16">
            <span className="eyebrow mb-4 block">How It Works</span>
            <h2 id="timeline-heading" className="heading-2 mb-4">Five steps to game day</h2>
            <p className="body-lg max-w-2xl mx-auto text-[var(--text-secondary)]">Streamlined workflow from discovery to analysis</p>
          </div>

          {/* Timeline - horizontal track on sm+, vertical track on mobile */}
          <div ref={trackRef} className="relative max-w-4xl mx-auto mb-16">
            {/* Horizontal track - 4px thick, fills with Ready Green on scroll */}
            <div className="hidden sm:block">
              <div className="timeline-track" role="progressbar" aria-valuenow={Math.round(timelineProgress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Workflow progress">
                <div className="timeline-fill" style={{ width: `${timelineProgress * 100}%` }} />
                <div className="timeline-token" style={{ left: `${timelineProgress * 100}%` }} aria-hidden="true" />
              </div>
            </div>

            {/* Mobile: vertical track on the left, steps stacked in a column */}
            <div className="sm:hidden flex gap-5">
              <div className="timeline-track-v" aria-hidden="true">
                <div className="timeline-fill-v" style={{ height: `${timelineProgress * 100}%` }} />
                <div className="timeline-token-v" style={{ top: `${timelineProgress * 100}%` }} />
              </div>
              <div className="flex-1 grid grid-cols-1 gap-8">
                {timelineSteps.map((step, index) => renderTimelineStep(step, index, true))}
              </div>
            </div>

            {/* Desktop/tablet: 5 columns with 48px circular icons, bold titles, status chips */}
            <div className="hidden sm:grid grid-cols-3 lg:grid-cols-5 gap-6 sm:mt-10">
              {timelineSteps.map((step, index) => renderTimelineStep(step, index))}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Split Roles */}
      <section className="section bg-[var(--bgsunk)] relative" aria-labelledby="workspace-heading">
        <div className="container">
          <div className="text-center mb-12">
            <span className="eyebrow mb-4 block">Workspace</span>
            <h2 id="workspace-heading" className="heading-2 mb-4">Switch lenses. See what matters.</h2>
            <p className="body-lg max-w-2xl mx-auto text-[var(--text-secondary)]">Each role gets a tailored view. Content cross-fades instantly as you switch.</p>
          </div>

          <div className="flex flex-col gap-8 lg:grid lg:grid-cols-12">
            {/* Left: Role List - scrollable with 4px left border turning green when active */}
            <div className="lg:col-span-4 sidebar-sticky" ref={rolesRef}>
              <div className="space-y-3" role="tablist" aria-label="Role views">
                {roles.map((role, index) => (
                  <button
                    key={role.id}
                    onClick={() => handleRoleChange(role.id)}
                    onMouseEnter={() => setActiveRole(role.id)}
                    role="tab"
                    aria-selected={activeRole === role.id}
                    aria-controls={`panel-${role.id}`}
                    id={`tab-${role.id}`}
                    data-role={role.id}
                    className={cn(
                      "w-full p-4 rounded-[var(--radius-md)] border transition-all duration-[var(--duration-normal)] text-left relative",
                      "hover:border-[var(--ready)] hover:bg-[var(--surface)]",
                      "border-l-4",
                      activeRole === role.id
                        ? "border-l-[var(--ready)] bg-[var(--surface)] shadow-[var(--shadow-sm)]"
                        : "border-l-transparent bg-[var(--surface)]"
                    )}
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-[var(--radius-md)] flex items-center justify-center flex-shrink-0",
                        activeRole === role.id
                          ? "bg-[var(--ready-10)] text-[var(--ready)]"
                          : "bg-[var(--bgsunk)] text-[var(--text-muted)]"
                      )}>
                        <role.icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-heading font-semibold text-[var(--text-primary)]">{role.label}</h4>
                        <p className="caption line-clamp-2 text-[var(--text-muted)]">{role.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Phone Mockup - static on mobile (shown first), sticky on desktop */}
            <div ref={phoneRef} className="order-first lg:order-none lg:col-span-8 scroll-mt-24">
              <div className="relative max-w-xs mx-auto lg:max-w-sm">
                <div className="device-mockup lg:sticky lg:top-24">
                  <div className="device-frame">
                    <div className="device-screen">
                      {roles.map((role) => (
                        <div
                          key={role.id}
                          id={`panel-${role.id}`}
                          role="tabpanel"
                          aria-labelledby={`tab-${role.id}`}
                          className={cn(
                            "absolute inset-0 p-4 overflow-y-auto transition-opacity duration-[var(--duration-normal)] ease-[var(--ease-smooth)]",
                            activeRole === role.id ? "opacity-100" : "opacity-0 pointer-events-none"
                          )}
                        >
                          {roleMockups[role.id as keyof typeof roleMockups]}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tactical Matchday Grid */}
      <section ref={pitchRef} className="section bg-[var(--surface)] relative" aria-labelledby="pitch-heading">
        <div className="container">
          <div className="text-center mb-12">
            <span className="eyebrow mb-4 block">Matchday Engine</span>
            <h2 id="pitch-heading" className="heading-2 mb-4">Tactical visualization in real-time</h2>
            <p className="body-lg max-w-2xl mx-auto text-[var(--text-secondary)]">4-3-3 formation with live positioning data and fixture calendar</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 columns: Pitch Visualization - bg-pitch, 4-3-3 formation dots pop-in */}
            <div className="lg:col-span-2">
              <div className="tactical-pitch">
                {/* Pitch Background SVG */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 600" preserveAspectRatio="none">
                  <rect width="800" height="600" fill="var(--pitch)" />
                  {/* Center line */}
                  <line x1="400" y1="0" x2="400" y2="600" stroke="var(--border)" strokeWidth="2" />
                  {/* Center circle */}
                  <circle cx="400" cy="300" r="91" fill="none" stroke="var(--border)" strokeWidth="2" />
                  <circle cx="400" cy="300" r="3" fill="var(--border)" />
                  {/* Penalty areas */}
                  <rect x="0" y="150" width="165" height="300" fill="none" stroke="var(--border)" strokeWidth="2" />
                  <rect x="635" y="150" width="165" height="300" fill="none" stroke="var(--border)" strokeWidth="2" />
                  {/* Goal areas */}
                  <rect x="0" y="210" width="55" height="180" fill="none" stroke="var(--border)" strokeWidth="2" />
                  <rect x="745" y="210" width="55" height="180" fill="none" stroke="var(--border)" strokeWidth="2" />
                  {/* Penalty spots */}
                  <circle cx="110" cy="300" r="3" fill="var(--border)" />
                  <circle cx="690" cy="300" r="3" fill="var(--border)" />
                  {/* Corner arcs */}
                  <path d="M 0 0 A 10 10 0 0 1 10 0" fill="none" stroke="var(--border)" strokeWidth="2" transform="translate(0, 0)" />
                  <path d="M 790 0 A 10 10 0 0 0 780 0" fill="none" stroke="var(--border)" strokeWidth="2" transform="translate(0, 0)"/>
                  <path d="M 0 600 A 10 10 0 0 0 10 600" fill="none" stroke="var(--border)" strokeWidth="2" transform="translate(0, 0)" />
                  <path d="M 790 600 A 10 10 0 0 1 780 600" fill="none" stroke="var(--border)" strokeWidth="2" transform="translate(0, 0)" />
                </svg>

                {/* Formation Dots - 4-3-3 pop in on scroll */}
                {formationPositions.map((pos, index) => (
                  <div
                    key={`${pos.role}-${index}`}
                    className="formation-dot"
                    style={{
                      left: `calc(${pos.x}% - 14px)`,
                      top: `calc(${pos.y}% - 14px)`,
                      animationDelay: `${index * 60}ms`,
                    }}
                  >
                    {pos.label}
                    <div className="formation-label">{pos.label}</div>
                  </div>
                ))}

                {/* Ball */}
                <div className="absolute animate-pop-in" style={{ left: "calc(52% - 6px)", top: "calc(48% - 6px)", animationDelay: "800ms" }}>
                  <div className="w-3 h-3 rounded-full bg-white shadow-[var(--shadow-lg)]" />
                </div>
              </div>

              {/* Legend */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-[28px] h-[28px] rounded-full bg-[var(--ready)] border-2 border-white" />
                  <span className="caption">Outfield Players</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-white" />
                  <span className="caption">Ball</span>
                </div>
              </div>
            </div>

            {/* Right column: Fixture List - slide up sequentially */}
            <div className="lg:col-span-1">
              <div className="space-y-3">
                {fixtures.map((fixture, index) => (
                  <div
                    key={fixture.date}
                    className={cn(
                      "card p-4 animate-slide-up",
                      "flex items-center gap-4"
                    )}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="w-16 flex-shrink-0 text-center">
                      <p className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--text-muted)]">{fixture.date}</p>
                      <p className="font-heading font-bold text-[var(--text-primary)]">{fixture.time}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-medium text-[var(--text-primary)] truncate">{fixture.home} vs {fixture.away}</p>
                      <p className="caption text-[var(--text-muted)] flex items-center gap-1">
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        {fixture.venue}
                      </p>
                    </div>
                    <StatusChip status={fixture.status} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section bg-[var(--bgsunk)]" aria-labelledby="features-heading">
        <div className="container">
          <div className="text-center mb-12">
            <span className="eyebrow mb-4 block">Features</span>
            <h2 id="features-heading" className="heading-2 mb-4">Everything you need to run a tournament</h2>
            <p className="body-lg max-w-2xl mx-auto text-[var(--text-secondary)]">From registration to results — one platform for the entire competition lifecycle.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={feature.title} className="card-hover p-6 animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="w-12 h-12 rounded-[var(--radius-md)] bg-[var(--ready-10)] flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-[var(--ready)]" aria-hidden="true" />
                </div>
                <CardTitle className="text-base mb-2">{feature.title}</CardTitle>
                <p className="body-sm text-[var(--text-muted)]">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Sports Strip */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)] py-10 sm:py-12" aria-labelledby="sports-heading">
        <div className="container">
          <p id="sports-heading" className="mb-6 text-center caption uppercase tracking-[0.08em] text-[var(--text-muted)]">Popular sports</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {sports.map((sport) => (
              <span
                key={sport}
                className="rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--bgsunk)] px-4 py-1.5 text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--ready)] hover:text-[var(--ready)] transition-colors touch-target"
              >
                {sport}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Tournaments */}
      <section className="section bg-[var(--bgsunk)]" aria-labelledby="tournaments-heading">
        <div className="container">
          <PageHeader
            title="Upcoming tournaments"
            description="Discover competitions happening near you."
            action={
              <Button variant="secondary" asChild>
                <Link href="/tournaments">View all tournaments <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
              </Button>
            }
          />
          {tournaments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {tournaments.map((tournament) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </div>
          ) : (
            <p className="body-sm text-[var(--text-muted)]">
              No upcoming tournaments yet. Check back soon.
            </p>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-[var(--rail)] relative overflow-hidden" aria-labelledby="cta-heading">
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: "radial-gradient(circle at 70% 30%, rgb(22 163 74) 0%, transparent 50%)",
        }} aria-hidden="true" />
        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--border)] p-8 sm:p-12 lg:p-16">
            <div className="mb-6 inline-flex items-center justify-center gap-2 rounded-[var(--radius-pill)] bg-[var(--ready-10)] px-4 py-2 text-sm font-medium text-[var(--ready)]">
              <Shield className="w-5 h-5" aria-hidden="true" />
              Trusted by 10,000+ organizers on TEVRA
            </div>
            <h2 id="cta-heading" className="heading-2 mb-4">Ready to get in the game?</h2>
            <p className="body-lg mb-8 max-w-xl mx-auto text-[var(--text-secondary)]">Join TEVRA today — free for teams and organizers.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="w-full sm:w-auto px-8 py-4 text-lg" asChild>
                <Link href="/signup">Create Account</Link>
              </Button>
              <Button variant="secondary" size="lg" className="w-full sm:w-auto px-8 py-4 text-lg" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
