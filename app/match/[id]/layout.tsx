import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MatchRail } from '@/components/match/MatchRail'
import { MatchTabs } from '@/components/match/MatchTabs'
import { ScoreHero } from '@/components/match/ScoreHero'
import { CommentaryList } from '@/components/match/CommentaryFeed'
import { getAllMatches, getMatch, getMatchIds } from '@/lib/data'

export async function generateStaticParams() {
  return (await getMatchIds()).map((id) => ({ id }))
}

export async function generateMetadata({ params }: LayoutProps<'/match/[id]'>): Promise<Metadata> {
  const m = await getMatch((await params).id)
  return { title: m ? `${m.teams[0]} v ${m.teams[1]}, ${m.title}` : 'Match' }
}

/**
 * Phone: one column. lg: match + live commentary. xl: other matches + match + commentary.
 * The score hero and tabs stay mounted while tabs change.
 */
export default async function MatchLayout({ children, params }: LayoutProps<'/match/[id]'>) {
  const { id } = await params
  const m = await getMatch(id)
  if (!m) notFound()
  const rail = (await getAllMatches())
    .filter((x) => x.state !== 'upcoming' || x.id === id)
    .slice(-8)
    .reverse()

  return (
    <main className="wrap pt-4 lg:pt-6">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[250px_minmax(0,1fr)_360px]">
        <aside className="hidden xl:block">
          <MatchRail matches={rail} current={id} />
        </aside>
        <div className="min-w-0 space-y-4">
          <ScoreHero m={m} />
          <MatchTabs id={id} />
          <div>{children}</div>
        </div>
        <aside className="hidden lg:block">
          <section className="card sticky top-[calc(var(--top-h)+24px)] max-h-[calc(100dvh-var(--top-h)-48px)] overflow-y-auto px-4 pt-4">
            <h2 className="sec-title flex items-center gap-2">
              {m.state === 'live' && <span className="live-dot" />}
              {m.state === 'live' ? 'Live commentary' : 'Commentary'}
            </h2>
            <CommentaryList balls={m.commentary.slice(0, 10)} />
          </section>
        </aside>
      </div>
    </main>
  )
}
