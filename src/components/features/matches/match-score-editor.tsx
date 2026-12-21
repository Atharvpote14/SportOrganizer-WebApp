"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Activity, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/use-toast"
import { MATCH_STATUS_OPTIONS } from "@/lib/tournaments"
import type { MatchScoreCardData } from "@/lib/matches"
import { updateMatchScore } from "@/app/tournaments/actions"

const selectClass =
  "w-full min-h-[44px] bg-[var(--bgsunk)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ready)]"

/** Scorekeeper editor for a match. Works from the tournament page and the match scorecard page. */
export function MatchScoreEditor({
  match,
  defaultOpen = false,
}: {
  match: Pick<
    MatchScoreCardData,
    "id" | "homeTeamId" | "homeTeamName" | "awayTeamName" | "homeScore" | "awayScore" | "status"
  >
  defaultOpen?: boolean
}) {
  const router = useRouter()
  const [open, setOpen] = React.useState(defaultOpen)
  const [homeScore, setHomeScore] = React.useState(match.homeScore === null ? "" : String(match.homeScore))
  const [awayScore, setAwayScore] = React.useState(match.awayScore === null ? "" : String(match.awayScore))
  const [status, setStatus] = React.useState(match.status)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (open) return
    setHomeScore(match.homeScore === null ? "" : String(match.homeScore))
    setAwayScore(match.awayScore === null ? "" : String(match.awayScore))
    setStatus(match.status)
  }, [match.homeScore, match.awayScore, match.status, open])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const toScore = (value: string) => (value.trim() === "" ? null : Number(value))
    setSaving(true)
    try {
      const result = await updateMatchScore({
        matchId: match.id,
        homeScore: toScore(homeScore),
        awayScore: toScore(awayScore),
        status,
      })
      if (!result.ok) {
        toast({ title: "Error", description: result.error, variant: "destructive" })
        return
      }
      toast({
        title: "Score saved",
        description: `${match.homeTeamName} vs ${match.awayTeamName} updated.`,
      })
      setOpen(false)
      router.refresh()
    } catch (err) {
      console.error("[tournaments] Save score failed:", err)
      toast({ title: "Error", description: "Could not save the score. Please try again.", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  if (!open) {
    return (
      <div className="flex justify-end border-t border-[var(--border)] pt-3">
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Activity className="w-4 h-4 mr-1" aria-hidden="true" />
          Update score
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSave} className="space-y-3 border-t border-[var(--border)] pt-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
        <div>
          <Label htmlFor={`home-score-${match.id}`}>{match.homeTeamName} score</Label>
          <Input
            id={`home-score-${match.id}`}
            type="number"
            min={0}
            step={1}
            value={homeScore}
            onChange={(e) => setHomeScore(e.target.value)}
            placeholder="0"
          />
        </div>
        <div>
          <Label htmlFor={`away-score-${match.id}`}>{match.awayTeamName} score</Label>
          <Input
            id={`away-score-${match.id}`}
            type="number"
            min={0}
            step={1}
            value={awayScore}
            onChange={(e) => setAwayScore(e.target.value)}
            placeholder="0"
          />
        </div>
        <div>
          <Label htmlFor={`match-status-${match.id}`}>Match status</Label>
          <select
            id={`match-status-${match.id}`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={selectClass}
          >
            {MATCH_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={saving}>
            <Save className="w-4 h-4 mr-1" aria-hidden="true" />
            {saving ? "Saving..." : "Save"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOpen(defaultOpen ? true : false)}
            disabled={saving}
            className={defaultOpen ? "hidden" : undefined}
          >
            Cancel
          </Button>
        </div>
      </div>
      <p className="text-xs text-[var(--text-muted)]">
        Set status to Live and save to show the score to everyone. Live and Completed matches need both scores.
      </p>
    </form>
  )
}
