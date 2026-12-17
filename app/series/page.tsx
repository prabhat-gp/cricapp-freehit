import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { SeriesMatches } from '@/components/series/SeriesMatches'
import { SeriesProgress } from '@/components/series/SeriesProgress'
import { ChevronDown } from '@/components/ui/Icons'
import { ListSkeleton } from '@/components/ui/Skeleton'
import { TeamMark } from '@/components/ui/TeamMark'
import { getSeriesList } from '@/lib/data'
import { FORMAT_LABEL } from '@/lib/format'

export const metadata: Metadata = { title: 'Series' }

async function SeriesData() {
  const list = await getSeriesList()
  if (!list.length)
    return <p className="card p-5 text-sm text-mu">No international series right now.</p>
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
      {list.map((s) => (
        <li key={s.id} className="card p-4">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex -space-x-1.5 classic:space-x-1">
              <TeamMark code={s.teams[0]} size={28} />
              <TeamMark code={s.teams[1]} size={28} />
            </span>
            <Link
              href={`/series/${s.id}`}
              className="flex min-h-11 min-w-0 flex-1 flex-col justify-center"
            >
              <span className="block truncate text-[15px] font-semibold">{s.name}</span>
              <span className="block text-xs text-mu">
                {FORMAT_LABEL[s.format]} · {s.matches.length}{' '}
                {s.matches.length === 1 ? 'match' : 'matches'}
              </span>
            </Link>
          </div>
          <SeriesProgress s={s} />
          <details className="group mt-3">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
              {s.status}
              <ChevronDown className="text-mu transition-transform group-open:rotate-180" />
            </summary>
            <SeriesMatches s={s} />
          </details>
        </li>
      ))}
    </ul>
  )
}

export default function SeriesPage() {
  return (
    <main className="wrap pt-4 lg:pt-8">
      <h1 className="mb-4 text-2xl lg:text-3xl">Series</h1>
      <Suspense fallback={<ListSkeleton />}>
        <SeriesData />
      </Suspense>
    </main>
  )
}
