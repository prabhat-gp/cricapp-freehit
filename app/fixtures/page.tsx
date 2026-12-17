import type { Metadata } from 'next'
import { FixturesView } from '@/components/cards/FixturesView'
import { getAllMatches, getSeriesList, today } from '@/lib/data'

export const metadata: Metadata = { title: 'Fixtures' }

export default async function FixturesPage() {
  const [matches, series] = await Promise.all([getAllMatches(), getSeriesList()])
  return (
    <main className="wrap pt-4 lg:pt-8">
      <h1 className="mb-4 text-2xl lg:text-3xl">Fixtures</h1>
      <FixturesView
        matches={matches}
        today={today()}
        series={series.map((s) => ({ id: s.id, name: s.name }))}
      />
    </main>
  )
}
