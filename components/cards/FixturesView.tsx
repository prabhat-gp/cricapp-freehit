'use client'

import { useState } from 'react'
import type { MatchSummary } from '@/lib/model'
import { useMounted } from '@/hooks/useMounted'
import { seriesKey } from '@/lib/format'
import { LiveCard } from './LiveCard'
import { ResultRow } from './ResultRow'
import { UpcomingRow } from './UpcomingRow'

const addDays = (ymd: string, n: number) => {
  const d = new Date(`${ymd}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
const localYmd = (iso: string) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Day strip (today in the middle) + that day's matches, in the viewer's time zone. */
export function FixturesView({
  matches,
  today: serverToday,
  series: allSeries,
}: {
  matches: MatchSummary[]
  today: string
  series: { id: string; name: string }[]
}) {
  const mounted = useMounted()
  // Server knows UTC "today"; the browser switches to the viewer's own date after hydration.
  const [picked, setDay] = useState<string | null>(null)
  const today = mounted ? localYmd(new Date().toISOString()) : serverToday
  const day = picked ?? today
  const [sid, setSid] = useState<string | null>(null)
  const days = [-2, -1, 0, 1, 2, 3].map((n) => addDays(today, n))
  const keyOf = (m: MatchSummary) => (mounted ? localYmd(m.startsAt) : m.startsAt.slice(0, 10))
  const inSeries = (m: MatchSummary) => !sid || seriesKey(m.seriesName) === sid
  const list = matches.filter((m) => keyOf(m) === day && inSeries(m))
  const inStrip = new Set(
    matches.filter((m) => days.includes(keyOf(m))).map((m) => seriesKey(m.seriesName)),
  )
  const series = allSeries.filter((s) => inStrip.has(s.id))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
      <aside className="min-w-0">
        <h2 className="sec-title mb-2 hidden lg:block">Series</h2>
        <div
          role="group"
          aria-label="Filter by series"
          className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0 lg:flex-col lg:items-stretch"
        >
          <button
            type="button"
            aria-pressed={sid === null}
            onClick={() => setSid(null)}
            className="chip tap lg:justify-start"
          >
            All series
          </button>
          {series.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={sid === s.id}
              onClick={() => setSid(s.id)}
              className="chip tap lg:justify-start lg:whitespace-normal lg:py-2 lg:text-left"
            >
              {s.name}
            </button>
          ))}
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
        <div role="group" aria-label="Choose a day" className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {days.map((d) => {
            const date = new Date(`${d}T12:00:00Z`)
            const count = matches.filter((m) => keyOf(m) === d && inSeries(m)).length
            const live = matches.some((m) => keyOf(m) === d && m.state === 'live' && inSeries(m))
            return (
              <button
                key={d}
                type="button"
                aria-pressed={d === day}
                aria-label={`${date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}, ${count} matches`}
                onClick={() => setDay(d)}
                className="flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-card border border-ln bg-sf text-mu transition-colors aria-pressed:border-ac aria-pressed:bg-ac aria-pressed:text-act"
              >
                <span className="font-tag text-[11px] font-semibold uppercase">
                  {d === today
                    ? 'Today'
                    : date.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })}
                </span>
                <span className="num text-lg leading-none font-bold">{date.getUTCDate()}</span>
                <span className="flex h-1.5 items-center gap-1">
                  {live ? (
                    <span className="live-dot size-1.5!" />
                  ) : (
                    count > 0 && <span className="size-1 rounded-full bg-current opacity-60" />
                  )}
                </span>
              </button>
            )
          })}
        </div>

        {list.length ? (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
            {list.map((m) => (
              <li key={m.id} className="min-w-0">
                {m.state === 'live' ? (
                  <LiveCard m={m} />
                ) : (
                  <div className="card px-4">
                    {m.state === 'upcoming' ? <UpcomingRow m={m} /> : <ResultRow m={m} />}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="card p-5 text-sm text-mu">No international matches on this day.</p>
        )}
      </div>
    </div>
  )
}
