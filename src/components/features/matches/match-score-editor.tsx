"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Check, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/use-toast"
import { MATCH_STATUS_OPTIONS } from "@/lib/tournaments"
import {
  MATCH_STATUS_CHIP,
  formatScoreDetail,
  scoreButtonPresets,
  type MatchScoreCardData,
} from "@/lib/matches"
import { recordScoreEvent, updateMatchDetails } from "@/app/tournaments/actions"

const selectClass =
  "w-full min-h-[44px] bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"

type Side = "home" | "away"

type ScoreState = {
  homeScore: number | null
  awayScore: number | null
  homeScoreDetail: string | null
  awayScoreDetail: string | null
  status: string
}

/**
 * Scorekeeper controls for one match. Every button saves at once, so there is no Save button.
 * Each sport gets its own score buttons: cricket +1/+4/+6, football Goal +1, and so on.
 */
export function MatchScoreEditor({
  match,
}: {
  match: Pick<
    MatchScoreCardData,
    | "id"
    | "sport"
    | "homeTeamName"
    | "awayTeamName"
    | "homeScore"
    | "awayScore"
    | "homeScoreDetail"
    | "awayScoreDetail"
    | "resultText"
    | "resultInfo"
    | "status"
  >
}) {
  const router = useRouter()
  const presets = scoreButtonPresets(match.sport)
  const isCricket = match.sport === "CRICKET"

  const [homeScore, setHomeScore] = React.useState<number | null>(match.homeScore)
  const [awayScore, setAwayScore] = React.useState<number | null>(match.awayScore)
  const [homeDetail, setHomeDetail] = React.useState<string | null>(match.homeScoreDetail)
  const [awayDetail, setAwayDetail] = React.useState<string | null>(match.awayScoreDetail)
  const [status, setStatus] = React.useState(match.status)

  const [resultText, setResultText] = React.useState(match.resultText ?? "")
  const [resultInfo, setResultInfo] = React.useState(match.resultInfo ?? "")
  const [showMeta, setShowMeta] = React.useState(
    match.status === "COMPLETED" || Boolean(match.resultText) || Boolean(match.resultInfo)
  )
  const [savingMeta, setSavingMeta] = React.useState(false)
  const [saved, setSaved] = React.useState(false)

  // Number of score requests that are still on the way to the server.
  const pending = React.useRef(0)
  // Score requests run one after the other, so fast taps add up correctly.
  const queue = React.useRef<Promise<void>>(Promise.resolve())
  const latest = React.useRef<ScoreState | null>(null)
  const savedTextRef = React.useRef(match.resultText ?? "")
  const savedInfoRef = React.useRef(match.resultInfo ?? "")
  const savedTimer = React.useRef<number | null>(null)

  // Take the server values when no tap is pending (for example after a page refresh).
  React.useEffect(() => {
    if (pending.current > 0) return
    setHomeScore(match.homeScore)
    setAwayScore(match.awayScore)
    setHomeDetail(match.homeScoreDetail)
    setAwayDetail(match.awayScoreDetail)
    setStatus(match.status)
  }, [
    match.homeScore,
    match.awayScore,
    match.homeScoreDetail,
    match.awayScoreDetail,
    match.status,
  ])

  React.useEffect(() => {
    return () => {
      if (savedTimer.current) window.clearTimeout(savedTimer.current)
    }
  }, [])

  const flashSaved = () => {
    setSaved(true)
    if (savedTimer.current) window.clearTimeout(savedTimer.current)
    savedTimer.current = window.setTimeout(() => setSaved(false), 2000)
  }

  const rollback = () => {
    // Go back to the values the server last sent us.
    const server = latest.current
    if (!server) {
      router.refresh()
      return
    }
    setHomeScore(server.homeScore)
    setAwayScore(server.awayScore)
    setHomeDetail(server.homeScoreDetail)
    setAwayDetail(server.awayScoreDetail)
    setStatus(server.status)
  }

  const sendScore = async (side: Side, points: number) => {
    pending.current += 1
    try {
      const res = await recordScoreEvent({ matchId: match.id, side, points })
      if (!res.ok) {
        toast({ title: "Error", description: res.error, variant: "destructive" })
        pending.current -= 1
        if (pending.current === 0) rollback()
        return
      }
      latest.current = {
        homeScore: res.homeScore,
        awayScore: res.awayScore,
        homeScoreDetail: res.homeScoreDetail,
        awayScoreDetail: res.awayScoreDetail,
        status: res.status,
      }
      pending.current -= 1
      if (pending.current === 0) {
        const server = latest.current
        setHomeScore(server.homeScore)
        setAwayScore(server.awayScore)
        setHomeDetail(server.homeScoreDetail)
        setAwayDetail(server.awayScoreDetail)
        setStatus(server.status)
        flashSaved()
        router.refresh()
      }
    } catch (err) {
      console.error("[live] Score update failed:", err)
      pending.current -= 1
      toast({
        title: "Error",
        description: "Could not update the score. Check your connection and try again.",
        variant: "destructive",
      })
      if (pending.current === 0) rollback()
    }
  }

  const applyScore = (side: Side, points: number) => {
    // Show the new score at once on this screen, then save it.
    if (side === "home") {
      setHomeScore((value) => (value ?? 0) + points)
    } else {
      setAwayScore((value) => (value ?? 0) + points)
    }
    setStatus((value) => (value === "SCHEDULED" || value === "POSTPONED" ? "LIVE" : value))
    queue.current = queue.current.then(() => sendScore(side, points))
  }

  const saveMeta = async (patch: {
    status?: string
    resultText?: string
    resultInfo?: string
  }): Promise<boolean> => {
    pending.current += 1
    setSavingMeta(true)
    try {
      const res = await updateMatchDetails({ matchId: match.id, ...patch })
      if (!res.ok) {
        toast({ title: "Error", description: res.error, variant: "destructive" })
        return false
      }
      flashSaved()
      router.refresh()
      return true
    } catch (err) {
      console.error("[live] Match details save failed:", err)
      toast({ title: "Error", description: "Could not save. Please try again.", variant: "destructive" })
      return false
    } finally {
      pending.current -= 1
      setSavingMeta(false)
    }
  }

  const handleStatusChange = async (value: string) => {
    const previous = status
    setStatus(value)
    const ok = await saveMeta({ status: value })
    if (!ok) setStatus(previous)
  }

  const handleResultBlur = () => {
    const next = resultText.trim()
    if (next === savedTextRef.current) return
    savedTextRef.current = next
    void saveMeta({ resultText: resultText })
  }

  const handleInfoBlur = () => {
    const next = resultInfo.trim()
    if (next === savedInfoRef.current) return
    savedInfoRef.current = next
    void saveMeta({ resultInfo: resultInfo })
  }

  const chip = MATCH_STATUS_CHIP[status] ?? { label: status, status: "info" as const }

  const sidePanel = (side: Side, name: string, score: number | null, detail: string | null) => (
    <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--bgsunk)] p-3">
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 truncate text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
          {name}
        </p>
        <div className="flex shrink-0 items-baseline gap-1.5">
          <span className="font-heading text-3xl font-bold leading-none tabular-nums text-[var(--text-primary)]">
            {score ?? 0}
          </span>
          {formatScoreDetail(detail) && (
            <span className="text-sm tabular-nums text-[var(--text-secondary)]">
              {formatScoreDetail(detail)}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const highlight = preset.points >= 4
          return (
            <Button
              key={preset.points}
              type="button"
              size="lg"
              variant={highlight ? "default" : "outline"}
              className="min-h-[48px] min-w-[52px] font-heading text-base font-bold"
              onClick={() => applyScore(side, preset.points)}
              aria-label={
                preset.points === 0
                  ? `Dot ball for ${name}`
                  : `Add ${preset.points} to ${name}`
              }
            >
              {preset.label}
            </Button>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="space-y-4 border-t border-[var(--border)] pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <Zap className="w-3.5 h-3.5 text-[var(--ready)]" aria-hidden="true" />
          Tap a button to change the score at once. No save needed.
        </p>
        <div className="flex items-center gap-2 text-xs">
          {savingMeta && <span className="text-[var(--text-muted)]">Saving...</span>}
          {saved && !savingMeta && (
            <span className="flex items-center gap-1 text-[var(--ready)]">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Saved
            </span>
          )}
          <span className="rounded-full border border-[var(--border)] px-2 py-0.5 font-medium text-[var(--text-secondary)]">
            {chip.label}
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {sidePanel("home", match.homeTeamName, homeScore, homeDetail)}
        {sidePanel("away", match.awayTeamName, awayScore, awayDetail)}
      </div>

      {!showMeta ? (
        <div>
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowMeta(true)}>
            Status and result lines
          </Button>
        </div>
      ) : (
        <div className="space-y-3 rounded-lg border border-[var(--border)] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Status and result lines
            </p>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowMeta(false)}>
              Hide
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor={`match-status-${match.id}`}>Match status</Label>
              <select
                id={`match-status-${match.id}`}
                value={status}
                onChange={(e) => void handleStatusChange(e.target.value)}
                className={selectClass}
              >
                {MATCH_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor={`match-result-${match.id}`}>Result line</Label>
              <Input
                id={`match-result-${match.id}`}
                value={resultText}
                onChange={(e) => setResultText(e.target.value)}
                onBlur={handleResultBlur}
                placeholder="e.g., IND won by 22 runs"
                maxLength={160}
              />
            </div>
            <div>
              <Label htmlFor={`match-info-${match.id}`}>Match info line</Label>
              <Input
                id={`match-info-${match.id}`}
                value={resultInfo}
                onChange={(e) => setResultInfo(e.target.value)}
                onBlur={handleInfoBlur}
                placeholder="e.g., ODI 5 of 5 (IND wins 3-1)"
                maxLength={160}
              />
            </div>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            These save by themselves: pick a status, or click outside a text box when you finish.
            {isCricket ? " Overs move on by one ball with each cricket button." : ""}
          </p>
        </div>
      )}
    </div>
  )
}
