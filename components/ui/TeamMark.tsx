import type React from 'react'
import { team, teamVars } from '@/lib/teams'

/**
 * Floodlights / Pulse: round badge in the jersey colour.
 * Classic: no badge, just a thin jersey-colour stripe (names stay black).
 */
export function TeamMark({ code, size = 32 }: { code: string; size?: number }) {
  return (
    <span
      className="tm"
      style={{ ...teamVars(code), '--tm': `${size}px` } as React.CSSProperties}
      aria-hidden
    >
      <span className="tm-badge">{code}</span>
      <span className="tm-stripe" />
    </span>
  )
}

export function TeamName({
  code,
  short = false,
  className = '',
}: {
  code: string
  short?: boolean
  className?: string
}) {
  const t = team(code)
  return <span className={className}>{short ? t.short : t.name}</span>
}
