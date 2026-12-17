import { teamVars } from '@/lib/teams'

export function WinProbability({
  teams,
  prob,
}: {
  teams: [string, string]
  prob: [number, number]
}) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm font-semibold">
        <span>
          {teams[0]} <span className="num text-mu">{prob[0]}%</span>
        </span>
        <span>
          <span className="num text-mu">{prob[1]}%</span> {teams[1]}
        </span>
      </div>
      <div
        className="flex h-2.5 gap-0.5 overflow-hidden rounded-full classic:rounded-sm"
        role="img"
        aria-label={`Win probability: ${teams[0]} ${prob[0]} percent, ${teams[1]} ${prob[1]} percent`}
      >
        <span
          className="wp-a h-full transition-[width] duration-700"
          style={{ width: `${prob[0]}%`, ...teamVars(teams[0]) }}
        />
        <span className="wp-b h-full flex-1" style={teamVars(teams[1])} />
      </div>
    </div>
  )
}
