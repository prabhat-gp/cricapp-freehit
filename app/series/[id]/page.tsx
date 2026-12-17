import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { SeriesMatches } from '@/components/series/SeriesMatches'
import { SeriesProgress } from '@/components/series/SeriesProgress'
import { ListSkeleton } from '@/components/ui/Skeleton'
import { TeamMark } from '@/components/ui/TeamMark'
import { getSeries } from '@/lib/data'
import { FORMAT_LABEL } from '@/lib/format'

export const metadata: Metadata = { title: 'Series' }

async function SeriesDetail({ params }: { params: Promise<{ id: string }> }) {
  const s = await getSeries((await params).id)
  if (!s) notFound()
  return (
    <>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex -space-x-2 classic:space-x-1">
          <TeamMark code={s.teams[0]} size={40} />
          <TeamMark code={s.teams[1]} size={40} />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl leading-tight lg:text-3xl">{s.name}</h1>
          <p className="text-sm text-mu">
            {FORMAT_LABEL[s.format]} · {s.matches.length}{' '}
            {s.matches.length === 1 ? 'match' : 'matches'}
          </p>
        </div>
      </div>
      <section className="card p-4 sm:p-5">
        <p className="mb-3 text-[15px] font-semibold">{s.status}</p>
        <SeriesProgress s={s} />
        <div className="mt-3">
          <SeriesMatches s={s} />
        </div>
      </section>
    </>
  )
}

export default function Page({ params }: PageProps<'/series/[id]'>) {
  return (
    <main className="wrap max-w-[960px] pt-4 lg:pt-8">
      <Suspense fallback={<ListSkeleton />}>
        <SeriesDetail params={params} />
      </Suspense>
    </main>
  )
}
