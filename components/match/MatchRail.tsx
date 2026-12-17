import Link from 'next/link'
import type { MatchSummary } from '@/lib/model'
import { scoreText } from '@/lib/format'
import { TeamMark } from '@/components/ui/TeamMark'

/** Desktop (xl+) left column: jump between today's matches without leaving the match centre. */
export function MatchRail({ matches, current }: { matches: MatchSummary[]; current: string }) {
  return (
    <nav aria-label="Other matches" className="card sticky top-[calc(var(--top-h)+24px)] p-2">
      <h2 className="sec-title px-2 pt-2 pb-1">Matches</h2>
      <ul>
        {matches.map((m) => (
          <li key={m.id}>
            <Link
              href={`/match/${m.id}`}
              aria-current={m.id === current ? 'page' : undefined}
              className="block rounded-inner px-2 py-2.5 hoverable:hover:bg-sf2 aria-[current=page]:bg-sf2"
            >
              <span className="mb-1 flex items-center gap-1.5 text-[11px] text-mu">
                {m.state === 'live' && <span className="live-dot size-1.5!" />}
                {m.title}
              </span>
              {m.teams.map((c) => {
                const inn = m.innings.filter((i) => i.team === c).at(-1)
                return (
                  <span key={c} className="flex items-center gap-2 py-0.5 text-sm">
                    <TeamMark code={c} size={20} />
                    <span className="flex-1 font-semibold">{c}</span>
                    {inn && <span className="num text-xs">{scoreText(inn)}</span>}
                  </span>
                )
              })}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
