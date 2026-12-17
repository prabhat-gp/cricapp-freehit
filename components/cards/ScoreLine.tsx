import type { MatchSummary } from '@/lib/model'
import { scoreText } from '@/lib/format'
import { TeamMark } from '@/components/ui/TeamMark'
import { teamNameOf } from '@/lib/teams'

/** One team row: mark, name, score. `strong` marks the batting team. */
export function ScoreLine({
  m,
  code,
  size = 'md',
}: {
  m: MatchSummary
  code: string
  size?: 'md' | 'lg'
}) {
  const inns = m.innings.filter((i) => i.team === code)
  const batting = m.state === 'live' && m.innings.at(-1)?.team === code
  const lost = m.state === 'complete' && m.winner && m.winner !== code
  return (
    <div className={`flex items-center gap-3 ${lost ? 'text-mu' : ''}`}>
      <TeamMark code={code} size={size === 'lg' ? 36 : 30} />
      <span
        className={`min-w-0 flex-1 truncate font-semibold ${size === 'lg' ? 'text-[17px]' : 'text-[15px]'}`}
      >
        <span className="hidden min-[360px]:inline">{teamNameOf(m.names, code)}</span>
        <span className="min-[360px]:hidden">{code}</span>
      </span>
      {inns.length > 0 && (
        <span className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span
            className={`num font-bold ${batting ? (size === 'lg' ? 'text-[26px] text-tx' : 'text-[20px] text-tx') : 'text-[17px]'}`}
          >
            {inns.map(scoreText).join(' & ')}
          </span>
          <span className="num text-xs text-mu">({inns.at(-1)!.overs})</span>
        </span>
      )}
    </div>
  )
}
