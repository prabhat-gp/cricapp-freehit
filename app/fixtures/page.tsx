import type { Metadata } from 'next'
import { Suspense } from 'react'
import { FixturesView } from '@/components/cards/FixturesView'
import { ListSkeleton } from '@/components/ui/Skeleton'
import { getAllMatches, getSeriesList, today } from '@/lib/data'

export const metadata: Metadata = { title: 'Fixtures' }

async function FixturesData() {
  const [matches, series] = await Promise.all([getAllMatches(), getSeriesList()])
  return (
    <FixturesView
      matches={matches}
      today={today()}
      series={series.map((s) => ({ id: s.id, name: s.name }))}
    />
  )
}

export default function FixturesPage() {
  return (
    <main className="wrap pt-4 lg:pt-8">
      <h1 className="mb-4 text-2xl lg:text-3xl">Fixtures</h1>
      <Suspense fallback={<ListSkeleton />}>
        <FixturesData />
      </Suspense>
    </main>
  )
}
