'use client'

import Link from 'next/link'
import type { MatchSummary } from '@/lib/model'
import { toggleIn, updatePrefs, usePrefs } from '@/hooks/usePrefs'
import { showToast } from '@/lib/toast'
import { BellIcon } from '@/components/ui/Icons'
import { LocalTime } from '@/components/ui/LocalTime'
import { TeamMark } from '@/components/ui/TeamMark'
import { TEAMS, teamNameOf } from '@/lib/teams'

const shortName = (m: MatchSummary, c: string) => TEAMS[c]?.short ?? teamNameOf(m.names, c)

export function UpcomingRow({ m }: { m: MatchSummary }) {
  const on = usePrefs().reminders.includes(m.id)
  return (
    <div className="flex items-center gap-3 py-3">
      <Link href={`/match/${m.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex -space-x-1.5 classic:space-x-1">
          <TeamMark code={m.teams[0]} size={28} />
          <TeamMark code={m.teams[1]} size={28} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold">
            {shortName(m, m.teams[0])} v {shortName(m, m.teams[1])}
          </span>
          <span className="block truncate text-xs text-mu">
            {m.title} · <LocalTime iso={m.startsAt} />
          </span>
        </span>
      </Link>
      <button
        type="button"
        aria-pressed={on}
        aria-label={`${on ? 'Cancel reminder' : 'Remind me'}: ${m.teams[0]} v ${m.teams[1]}, ${m.title}`}
        onClick={() => {
          updatePrefs((p) => ({ ...p, reminders: toggleIn(p.reminders, m.id) }))
          showToast(on ? 'Reminder removed' : 'We’ll remind you at the start')
        }}
        className="chip tap flex-none"
      >
        <BellIcon />
        <span className="hidden sm:inline">{on ? 'Reminding' : 'Remind'}</span>
      </button>
    </div>
  )
}
