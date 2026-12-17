import type React from 'react'
import Link from 'next/link'
import { LocalTime } from '@/components/ui/LocalTime'
import { TeamMark } from '@/components/ui/TeamMark'
import { getMatch } from '@/lib/data'
import { team } from '@/lib/teams'

export default async function InfoTab({ params }: PageProps<'/match/[id]/info'>) {
  const m = (await getMatch((await params).id))!
  const rows: [string, React.ReactNode][] = [
    [
      'Series',
      <Link
        key="s"
        href={`/series/${m.seriesId}`}
        className="underline decoration-ln underline-offset-4"
      >
        {m.seriesName}
      </Link>,
    ],
    ['Match', m.title],
    ['Venue', `${m.venue}, ${m.city}`],
    ['Starts', <LocalTime key="t" iso={m.startsAt} mode="full" />],
    ['Toss', m.toss ?? 'Not yet'],
    ...(m.umpires ? ([['Umpires', m.umpires]] as [string, string][]) : []),
  ]
  return (
    <div className="space-y-4">
      <section className="card p-4">
        <h2 className="sec-title mb-2">Match info</h2>
        <dl className="divide-y divide-ln">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[96px_1fr] gap-3 py-2.5 text-sm">
              <dt className="text-mu">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
        {m.teams.map((c) => (
          <section key={c} className="card p-4">
            <h2 className="mb-3 flex items-center gap-2.5 text-[15px]">
              <TeamMark code={c} size={26} />
              {team(c).name}
            </h2>
            {m.playingXI?.[c] ? (
              <ol className="grid grid-cols-1 gap-x-4 text-sm min-[420px]:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
                {m.playingXI[c].map((p, i) => (
                  <li key={p} className="flex gap-2 border-b border-ln py-2">
                    <span className="num w-5 text-mu">{i + 1}</span>
                    {p}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-mu">Playing XI is announced at the toss.</p>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
