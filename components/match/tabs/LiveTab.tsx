'use client'

import Link from 'next/link'
import { Batters } from '../Batters'
import { RunChart } from '../RunChart'
import { ThisOver } from '../ThisOver'
import { WinProbability } from '../WinProbability'
import { useMatch } from '../MatchProvider'
import { LocalTime } from '@/components/ui/LocalTime'
import { ChevronRight } from '@/components/ui/Icons'

const MAX_OVERS = { ODI: 50, T20I: 20, TEST: 0 } as const

export function LiveTab() {
  const { m } = useMatch()
  const maxOvers = MAX_OVERS[m.format]

  if (m.state === 'upcoming') {
    return (
      <div className="card p-5">
        <p className="text-[15px] font-semibold">The match hasn’t started yet.</p>
        <p className="mt-1 text-sm text-mu">
          Starts <LocalTime iso={m.startsAt} mode="full" />. Live scores appear here the moment play
          begins.
        </p>
        <Link href={`/match/${m.id}/info`} className="chip tap mt-4">
          Match info <ChevronRight />
        </Link>
      </div>
    )
  }

  const hasWorm = m.worm && maxOvers > 0 && m.worm.some((w) => w.perOver.length)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
      {m.state === 'live' && m.thisOver && m.thisOver.length > 0 && (
        <section className="card p-4">
          <ThisOver balls={m.thisOver} />
        </section>
      )}
      {m.state === 'live' && m.batters && m.batters.length > 0 && (
        <section aria-label="At the crease" className="card p-4 md:row-span-2">
          <Batters batters={m.batters} bowler={m.bowler} lastWicket={m.lastWicket} />
        </section>
      )}
      {m.winProb && m.state === 'live' && (
        <section className="card p-4">
          <h2 className="sec-title mb-3">
            Win probability <span className="normal-case tracking-normal">(estimate)</span>
          </h2>
          <WinProbability teams={m.teams} prob={m.winProb} />
        </section>
      )}
      {hasWorm && (
        <section className="card p-4 md:col-span-2">
          <h2 className="sec-title mb-3">Runs by over</h2>
          <RunChart worm={m.worm!} maxOvers={maxOvers} />
        </section>
      )}
      {m.state === 'complete' && (
        <div className="card p-5 md:col-span-2">
          <p className="text-[15px] font-semibold">{m.status}</p>
          <Link href={`/match/${m.id}/scorecard`} className="chip tap mt-4">
            Full scorecard <ChevronRight />
          </Link>
        </div>
      )}
      {m.state === 'live' && !m.thisOver?.length && !m.batters?.length && (
        <p className="card p-5 text-sm text-mu md:col-span-2">
          Ball-by-ball detail isn’t available for this match on our current data plan. The score
          above updates automatically.
        </p>
      )}
    </div>
  )
}
