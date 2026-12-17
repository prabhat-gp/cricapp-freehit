import type { BatterLine, BowlerLine } from '@/lib/model'
import { economy, oversFromBalls, strikeRate } from '@/lib/format'

const th =
  'px-1.5 py-2 text-right font-tag text-[11px] font-semibold tracking-wider text-mu uppercase'
const td = 'num px-1.5 py-2.5 text-right text-sm'

export function Batters({
  batters,
  bowler,
  lastWicket,
}: {
  batters: BatterLine[]
  bowler?: BowlerLine
  lastWicket?: string
}) {
  return (
    <div className="space-y-4">
      <table className="w-full border-collapse">
        <caption className="sr-only">Batters at the crease</caption>
        <thead>
          <tr className="border-b border-ln">
            <th scope="col" className={`${th} pl-0 text-left`}>
              Batter
            </th>
            <th scope="col" className={th}>
              R
            </th>
            <th scope="col" className={th}>
              B
            </th>
            <th scope="col" className={`${th} hidden min-[380px]:table-cell`}>
              4s
            </th>
            <th scope="col" className={`${th} hidden min-[380px]:table-cell`}>
              6s
            </th>
            <th scope="col" className={`${th} pr-0`}>
              SR
            </th>
          </tr>
        </thead>
        <tbody>
          {batters.map((b) => (
            <tr key={b.name} className="border-b border-ln last:border-0">
              <th scope="row" className="py-2.5 pr-1.5 text-left text-[15px] font-semibold">
                {b.name}
                {b.onStrike && (
                  <span className="ml-1 text-aci" aria-label="on strike">
                    *
                  </span>
                )}
              </th>
              <td className={`${td} font-bold`}>{b.runs}</td>
              <td className={td}>{b.balls}</td>
              <td className={`${td} hidden min-[380px]:table-cell`}>{b.fours}</td>
              <td className={`${td} hidden min-[380px]:table-cell`}>{b.sixes}</td>
              <td className={`${td} pr-0 text-mu`}>{strikeRate(b.runs, b.balls)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {bowler && (
        <table className="w-full border-collapse">
          <caption className="sr-only">Current bowler</caption>
          <thead>
            <tr className="border-b border-ln">
              <th scope="col" className={`${th} pl-0 text-left`}>
                Bowler
              </th>
              <th scope="col" className={th}>
                O
              </th>
              <th scope="col" className={th}>
                M
              </th>
              <th scope="col" className={th}>
                R
              </th>
              <th scope="col" className={th}>
                W
              </th>
              <th scope="col" className={`${th} pr-0`}>
                Econ
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="py-2.5 pr-1.5 text-left text-[15px] font-semibold">
                {bowler.name}
              </th>
              <td className={td}>{oversFromBalls(bowler.balls)}</td>
              <td className={td}>{bowler.maidens}</td>
              <td className={td}>{bowler.runs}</td>
              <td className={`${td} font-bold`}>{bowler.wickets}</td>
              <td className={`${td} pr-0 text-mu`}>{economy(bowler)}</td>
            </tr>
          </tbody>
        </table>
      )}
      {lastWicket && (
        <p className="text-xs text-mu">
          Last wicket: <span className="font-semibold text-tx">{lastWicket}</span>
        </p>
      )}
    </div>
  )
}
