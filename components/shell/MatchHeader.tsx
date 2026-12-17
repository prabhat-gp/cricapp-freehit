import { Suspense } from 'react'
import { BackButton } from '@/components/shell/BackButton'
import { Logo } from '@/components/shell/Logo'
import { getMatch } from '@/lib/data'

async function Title({ params }: { params: Promise<{ id: string }> }) {
  const m = await getMatch((await params).id).catch(() => null)
  if (!m) return null
  return (
    <span className="truncate font-head text-[15px] font-semibold">
      {m.teams[0]} v {m.teams[1]} · {m.title}
    </span>
  )
}

/** Inside a match on phones/tablets: Back + "AUS v IND · 3rd ODI". Desktop keeps the logo. */
export function MatchHeader({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <div className="flex min-w-0 items-center gap-1 lg:hidden">
        <BackButton />
        <Suspense fallback={null}>
          <Title params={params} />
        </Suspense>
      </div>
      <div className="hidden lg:block">
        <Logo />
      </div>
    </>
  )
}
