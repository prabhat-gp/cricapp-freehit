import { teamVars } from '@/lib/teams'

/**
 * Cumulative runs by over for each innings ("worm"). Plain SVG, no chart library.
 * The plot stretches to any width at a fixed height; labels are HTML so text never distorts.
 */
export function RunChart({
  worm,
  maxOvers,
}: {
  worm: { team: string; perOver: number[] }[]
  maxOvers: number
}) {
  const maxRuns = Math.max(...worm.flatMap((w) => w.perOver), 50)
  const top = Math.ceil(maxRuns / 50) * 50
  const x = (o: number) => (o / maxOvers) * 100
  const y = (r: number) => 100 - (r / top) * 100
  return (
    <figure>
      <div className="grid grid-cols-[28px_1fr] gap-x-2">
        <div
          className="num flex h-[160px] flex-col justify-between text-right text-[10px] leading-none text-mu md:h-[200px]"
          aria-hidden
        >
          <span>{top}</span>
          <span>{top / 2}</span>
          <span>0</span>
        </div>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-[160px] w-full overflow-visible md:h-[200px]"
          role="img"
          aria-label={`Runs by over: ${worm.map((w) => `${w.team} ${w.perOver.at(-1)} after ${w.perOver.length} overs`).join(', ')}`}
        >
          {[0, 50, 100].map((t) => (
            <line
              key={t}
              x1="0"
              x2="100"
              y1={t}
              y2={t}
              stroke="var(--ln)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {worm.map((w, i) => (
            <polyline
              key={w.team}
              className={i === 0 ? 'worm-a' : 'worm-b'}
              style={teamVars(w.team)}
              fill="none"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              points={[`0,100`, ...w.perOver.map((r, o) => `${x(o + 1)},${y(r)}`)].join(' ')}
            />
          ))}
        </svg>
        <span />
        <div className="num mt-1.5 flex justify-between text-[10px] text-mu" aria-hidden>
          <span>0</span>
          <span>{Math.round(maxOvers / 2)}</span>
          <span>{maxOvers} ov</span>
        </div>
      </div>
      <figcaption className="mt-3 flex gap-4 text-xs text-mu">
        {worm.map((w, i) => (
          <span key={w.team} className="flex items-center gap-1.5">
            <svg width="18" height="6" aria-hidden>
              <line
                x1="0"
                x2="18"
                y1="3"
                y2="3"
                strokeWidth="2.5"
                className={i === 0 ? 'worm-a' : 'worm-b'}
                style={teamVars(w.team)}
              />
            </svg>
            {w.team}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
