import type { MatchDetail } from '@/lib/model'
import { FORMAT_LABEL } from '@/lib/format'
import { LiveBadge, orderBatting } from '@/components/cards/LiveCard'
import { ScoreLine } from '@/components/cards/ScoreLine'
import { Freshness } from '@/components/ui/Freshness'
import { LocalTime } from '@/components/ui/LocalTime'

function Stat({ k, v }: { k: string; v: string | number }) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="font-tag text-[11px] tracking-wider text-mu uppercase">{k}</span>
      <span className="num text-sm font-bold">{v}</span>
    </span>
  )
}

/** Shared by every match tab: teams, big score, status and rates. */
export function ScoreHero({ m, failing }: { m: MatchDetail; failing?: boolean }) {
  return (
    <section aria-label="Score" className="card p-4 sm:p-5 lg:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mu">
        {m.state === 'live' && <LiveBadge />}
        {m.state === 'complete' && (
          <span className="font-tag font-bold tracking-wider uppercase">Result</span>
        )}
        {m.state === 'upcoming' && (
          <span className="font-tag font-bold tracking-wider uppercase">Upcoming</span>
        )}
        <span className="rounded-chip border border-ln px-2 py-0.5 font-tag text-[11px] font-semibold">
          {FORMAT_LABEL[m.format]}
        </span>
        <span className="min-w-0 basis-full truncate sm:basis-0 sm:flex-1">
          {[
            m.title,
            m.seriesName.split(',')[0],
            m.venue && [m.venue, m.city].filter((x, i, a) => x && a.indexOf(x) === i).join(', '),
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </div>

      <h1 className="sr-only">
        {m.teams[0]} v {m.teams[1]}, {m.title}
      </h1>
      <div className="space-y-3">
        {orderBatting(m).map((c) => (
          <ScoreLine key={c} m={m} code={c} size="lg" />
        ))}
      </div>

      <p className={`mt-4 text-[15px] font-semibold ${m.state === 'live' ? 'text-aci' : ''}`}>
        {m.state === 'upcoming' ? (
          <>
            Starts <LocalTime iso={m.startsAt} mode="full" />
          </>
        ) : (
          m.status
        )}
      </p>

      {m.state === 'live' && (
        <div className="mt-2">
          <Freshness at={m.updatedAt} failing={failing} />
        </div>
      )}
      {m.state === 'live' && (m.crr || m.rrr || m.target) && (
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 border-t border-ln pt-3">
          {m.crr !== undefined && <Stat k="CRR" v={m.crr.toFixed(2)} />}
          {m.rrr !== undefined && <Stat k="Req" v={m.rrr.toFixed(2)} />}
          {m.target !== undefined && <Stat k="Target" v={m.target} />}
          {m.partnership && (
            <Stat k="P'ship" v={`${m.partnership.runs} (${m.partnership.balls})`} />
          )}
        </div>
      )}
    </section>
  )
}
