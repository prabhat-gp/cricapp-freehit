import Link from 'next/link'
import type { Series } from '@/lib/model'
import { LocalTime } from '@/components/ui/LocalTime'
import { ChevronRight } from '@/components/ui/Icons'

export function SeriesMatches({ s }: { s: Series }) {
  return (
    <ul className="divide-y divide-ln">
      {s.matches.map((m) => (
        <li key={m.id}>
          <Link href={`/match/${m.id}`} className="flex min-h-14 items-center gap-3 py-2.5">
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[15px] font-semibold">
                {m.state === 'live' && <span className="live-dot" />}
                {m.title}
                <span className="text-xs font-normal text-mu">
                  · <LocalTime iso={m.startsAt} mode="day-time" />
                </span>
              </span>
              <span className="block truncate text-xs text-mu">
                {m.state === 'complete' ? (
                  m.result
                ) : m.state === 'live' ? (
                  'Live now'
                ) : (
                  <LocalTime iso={m.startsAt} />
                )}
              </span>
            </span>
            <ChevronRight className="flex-none text-mu" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
