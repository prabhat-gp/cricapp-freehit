import { BackButton } from '@/components/shell/BackButton'
import { Logo } from '@/components/shell/Logo'
import { getMatch } from '@/lib/data'

/** Inside a match on phones/tablets: Back + "AUS v IND · 3rd ODI". Desktop keeps the logo. */
export async function MatchHeader({ id }: { id: string }) {
  const m = await getMatch(id)
  return (
    <>
      <div className="flex min-w-0 items-center gap-1 lg:hidden">
        <BackButton />
        {m && (
          <span className="truncate font-head text-[15px] font-semibold">
            {m.teams[0]} v {m.teams[1]} · {m.title}
          </span>
        )}
      </div>
      <div className="hidden lg:block">
        <Logo />
      </div>
    </>
  )
}
