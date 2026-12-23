"use client"

import * as React from "react"

/** How long the popup stays on the card after a score event. */
const POPUP_VISIBLE_MS = 7000

/**
 * Big popup that shows on the live score card for a few seconds after the scorekeeper
 * taps a score button, for example "6!", "4!" or "GOAL!".
 */
export function MatchEventPopup({ text, at }: { text: string | null; at: string | null }) {
  const [visible, setVisible] = React.useState(false)
  const [shownText, setShownText] = React.useState("")

  React.useEffect(() => {
    if (!text || !at) return
    const eventTime = new Date(at).getTime()
    if (Number.isNaN(eventTime)) return
    const age = Date.now() - eventTime
    if (age > POPUP_VISIBLE_MS) {
      setVisible(false)
      return
    }
    setShownText(text)
    setVisible(true)
    const timer = window.setTimeout(() => setVisible(false), POPUP_VISIBLE_MS - age)
    return () => window.clearTimeout(timer)
  }, [text, at])

  if (!visible) return null

  const big = /[46]!|GOAL/i.test(shownText)

  return (
    <span
      role="status"
      aria-live="polite"
      className={
        big
          ? "pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 animate-pop-in rounded-2xl border-2 border-[var(--ready)] bg-[var(--rail)] px-5 py-3 font-heading text-4xl font-extrabold leading-none text-white shadow-2xl"
          : "pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 animate-pop-in rounded-xl border border-[var(--ready)] bg-[var(--rail)] px-4 py-2 font-heading text-xl font-bold leading-none text-white shadow-xl"
      }
    >
      {shownText}
    </span>
  )
}
