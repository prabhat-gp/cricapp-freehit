'use client'

import { useMemo, useState } from 'react'
import type { MatchSummary } from '@/lib/model'
import { teamNameOf } from '@/lib/teams'
import { useLive } from '@/hooks/useLive'
import { Freshness } from '@/components/ui/Freshness'
import { SearchIcon } from '@/components/ui/Icons'
import { LiveCard } from './LiveCard'
import { ResultRow } from './ResultRow'
import { UpcomingRow } from './UpcomingRow'

const FILTERS = [
  { k: 'all', label: 'All' },
  { k: 'live', label: 'Live' },
  { k: 'TEST', label: 'Tests' },
  { k: 'ODI', label: 'ODIs' },
  { k: 'T20I', label: 'T20Is' },
] as const
type FilterKey = (typeof FILTERS)[number]['k']

function matches(m: MatchSummary, f: FilterKey, q: string) {
  if (f === 'live' && m.state !== 'live') return false
  if (f !== 'all' && f !== 'live' && m.format !== f) return false
  if (!q) return true
  const hay = [
    m.seriesName,
    m.venue,
    m.city,
    m.title,
    ...m.teams,
    ...m.teams.map((t) => teamNameOf(m.names, t)),
  ]
    .join(' ')
    .toLowerCase()
  return hay.includes(q)
}

type HomeData = { live: MatchSummary[]; upcoming: MatchSummary[]; results: MatchSummary[] }

export function HomeFeed({ initial }: { initial: HomeData }) {
  const { data, isError } = useLive<HomeData>(
    ['home'],
    '/api/home',
    initial,
    initial.live.length ? 15000 : 120000,
  )
  const { live, upcoming, results } = data
  const [filter, setFilter] = useState<FilterKey>('all')
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const v = useMemo(
    () => ({
      live: live.filter((m) => matches(m, filter, q)),
      upcoming: upcoming.filter((m) => matches(m, filter, q)),
      results: results.filter((m) => matches(m, filter, q)),
    }),
    [live, upcoming, results, filter, q],
  )

  return (
    <div className="space-y-4">
      <div className="space-y-4 lg:flex lg:items-center lg:gap-4 lg:space-y-0">
        <label className="flex h-12 items-center lg:w-[420px] lg:flex-none gap-2.5 rounded-card border border-ln bg-sf px-4 text-mu focus-within:border-aci">
          <SearchIcon width={20} height={20} />
          <span className="sr-only">Search teams, series or venues</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search teams, series, venues"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-tx outline-none placeholder:text-mu"
          />
        </label>

        <div
          role="group"
          aria-label="Filter by format"
          className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0"
        >
          {FILTERS.map((f) => (
            <button
              key={f.k}
              type="button"
              aria-pressed={filter === f.k}
              onClick={() => setFilter(f.k)}
              className="chip tap"
            >
              {f.k === 'live' && <span className="live-dot" />}
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 pt-2 lg:grid-cols-12 lg:gap-8">
        <section aria-labelledby="live-h" className="min-w-0 lg:col-span-8">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 id="live-h" className="sec-title">
              Live now
            </h2>
            {live.length > 0 && <Freshness at={live[0].updatedAt} failing={isError} />}
          </div>
          {v.live.length ? (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {v.live.map((m) => (
                <LiveCard key={m.id} m={m} />
              ))}
            </div>
          ) : (
            <p className="card p-5 text-sm text-mu">
              No live matches{q || filter !== 'all' ? ' for this filter' : ' right now'}.
            </p>
          )}
        </section>

        {filter !== 'live' && (
          <aside className="min-w-0 space-y-6 lg:col-span-4">
            <section aria-labelledby="soon-h">
              <h2 id="soon-h" className="sec-title mb-1">
                Starting soon
              </h2>
              <div className="card divide-y divide-ln px-4">
                {v.upcoming.length ? (
                  v.upcoming.map((m) => <UpcomingRow key={m.id} m={m} />)
                ) : (
                  <p className="py-4 text-sm text-mu">Nothing scheduled for this filter.</p>
                )}
              </div>
            </section>
            <section aria-labelledby="res-h">
              <h2 id="res-h" className="sec-title mb-1">
                Results
              </h2>
              <div className="card divide-y divide-ln px-4">
                {v.results.length ? (
                  v.results.map((m) => <ResultRow key={m.id} m={m} />)
                ) : (
                  <p className="py-4 text-sm text-mu">No results for this filter.</p>
                )}
              </div>
            </section>
          </aside>
        )}
      </div>
    </div>
  )
}
