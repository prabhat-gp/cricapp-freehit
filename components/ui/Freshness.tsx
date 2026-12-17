'use client'

import { useEffect, useState } from 'react'

/** "Updated 12s ago"; "Reconnecting…" when updates have failed for a while. */
export function Freshness({ at, failing }: { at?: string; failing?: boolean }) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [])
  if (!at || now === null) return <span className="text-xs text-mu">&nbsp;</span>
  const s = Math.max(0, Math.round((now - +new Date(at)) / 1000))
  const text =
    failing && s > 30
      ? 'Reconnecting…'
      : s < 60
        ? `Updated ${s}s ago`
        : s < 3600
          ? `Updated ${Math.round(s / 60)} min ago`
          : `Updated ${Math.round(s / 3600)} h ago`
  return (
    <span className="text-xs text-mu" aria-live="off">
      {text}
    </span>
  )
}
