import type { Series } from '@/lib/model'
import { teamVars } from '@/lib/teams'

/** One segment per match, filled in the winner's jersey colour (black in Classic). */
export function SeriesProgress({ s }: { s: Series }) {
  return (
    <div
      className="flex gap-1"
      role="img"
      aria-label={`${s.status}. ${s.matches.filter((m) => m.state === 'complete').length} of ${s.matches.length} matches played`}
    >
      {s.matches.map((m) => (
        <span
          key={m.id}
          className={`h-2 flex-1 rounded-full classic:rounded-none ${m.winner ? 'sp-won' : m.state === 'live' ? 'sp-live' : 'bg-sf2'}`}
          style={m.winner ? teamVars(m.winner) : undefined}
        />
      ))}
    </div>
  )
}
