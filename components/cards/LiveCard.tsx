import Link from 'next/link'
import type { MatchSummary } from '@/lib/model'
import { FORMAT_LABEL } from '@/lib/format'
import { BallChip } from '@/components/ui/BallChip'
import { WinProbability } from '@/components/match/WinProbability'
import { ScoreLine } from './ScoreLine'

export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 font-tag text-[11px] font-bold tracking-wider text-live uppercase">
      <span className="live-dot" />
      Live
    </span>
  )
}

/** The hero card for a live match. Tapping opens the match centre. */
export function LiveCard({ m }: { m: MatchSummary }) {
  const slots = Array.from({ length: 6 }, (_, i) => m.thisOver?.[i])
  return (
    <Link
      href={`/match/${m.id}`}
      className="card block p-4 transition-colors hoverable:hover:border-mu/40 sm:p-5 pulse:active:scale-[0.99]"
    >
      <div className="mb-3 flex items-center gap-2 text-xs text-mu">
        <LiveBadge />
        <span className="min-w-0 truncate">
          {m.title} · {m.seriesName.split(',')[0]}
        </span>
        <span className="ml-auto rounded-chip border border-ln px-2 py-0.5 font-tag text-[11px] font-semibold">
          {FORMAT_LABEL[m.format]}
        </span>
      </div>
      <div className="space-y-2.5">
        {orderBatting(m).map((c) => (
          <ScoreLine key={c} m={m} code={c} size="lg" />
        ))}
      </div>
      <p className="mt-3 text-sm font-semibold text-aci">{m.status}</p>
      {m.thisOver && (
        <div className="mt-3 flex items-center gap-1.5">
          <span className="mr-1 hidden font-tag min-[360px]:inline text-[11px] tracking-wider text-mu uppercase">
            This over
          </span>
          {slots.map((b, i) => (
            <BallChip key={i} ball={b} className="size-7! text-xs!" />
          ))}
        </div>
      )}
      {m.winProb && (
        <div className="mt-4 border-t border-ln pt-3">
          <WinProbability teams={m.teams} prob={m.winProb} />
        </div>
      )}
    </Link>
  )
}

/** Batting team first in a live match; otherwise home team first. */
export function orderBatting(m: MatchSummary): string[] {
  const bat = m.state === 'live' ? m.innings.at(-1)?.team : undefined
  return bat ? [bat, ...m.teams.filter((t) => t !== bat)] : [...m.teams]
}
