import { Suspense, type ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { MatchProvider } from '@/components/match/MatchProvider'
import { MatchRail } from '@/components/match/MatchRail'
import { MatchTabs } from '@/components/match/MatchTabs'
import { CommentaryPanel } from '@/components/match/tabs/CommentaryTab'
import { LiveHero } from '@/components/match/tabs/LiveHero'
import { MatchSkeleton } from '@/components/ui/Skeleton'
import { getMatch, getRail } from '@/lib/data'

/**
 * Phone: one column. lg: match + commentary. xl: other matches + match + commentary.
 * The score hero and tabs stay mounted while tabs change; all tabs share one live copy.
 */
async function MatchShell({
  params,
  children,
}: {
  params: Promise<{ id: string }>
  children: ReactNode
}) {
  const { id } = await params
  const [m, rail] = await Promise.all([getMatch(id), getRail(id)])
  if (!m) notFound()
  return (
    <MatchProvider initial={m}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[250px_minmax(0,1fr)_360px]">
        <aside className="hidden xl:block">
          <MatchRail matches={rail} current={id} />
        </aside>
        <div className="min-w-0 space-y-4">
          <LiveHero />
          <MatchTabs id={id} />
          <div>{children}</div>
        </div>
        <aside className="hidden lg:block">
          <CommentaryPanel />
        </aside>
      </div>
    </MatchProvider>
  )
}

export default function MatchLayout({ children, params }: LayoutProps<'/match/[id]'>) {
  return (
    <main className="wrap pt-4 lg:pt-6">
      <Suspense fallback={<MatchSkeleton />}>
        <MatchShell params={params}>{children}</MatchShell>
      </Suspense>
    </main>
  )
}
