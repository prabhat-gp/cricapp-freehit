'use client'

import { useState } from 'react'
import type { ScorecardInnings } from '@/lib/model'
import { economy, oversFromBalls, scoreText, strikeRate } from '@/lib/format'
import { teamNameOf } from '@/lib/teams'

const th =
  'px-2 py-2 text-right font-tag text-[11px] font-semibold tracking-wider text-mu uppercase whitespace-nowrap'
const td = 'num px-1 sm:px-2 py-2.5 text-right text-sm whitespace-nowrap'

export function Scorecard({
  innings,
  names,
}: {
  innings: ScorecardInnings[]
  names?: Record<string, string>
}) {
  const [i, setI] = useState(innings.length - 1)
  const inn = innings[i]
  return (
    <div className="space-y-4">
      {innings.length > 1 && (
        <div
          role="tablist"
          aria-label="Innings"
          className="hide-scrollbar flex gap-2 overflow-x-auto py-1"
        >
          {innings.map((x, k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={k === i}
              onClick={() => setI(k)}
              className="chip tap"
            >
              {teamNameOf(names, x.team)} <span className="num">{scoreText(x)}</span>
            </button>
          ))}
        </div>
      )}

      <section className="card overflow-hidden">
        <h2 className="flex items-baseline justify-between border-b border-ln px-4 py-3">
          <span className="text-[15px]">{teamNameOf(names, inn.team)} innings</span>
          <span className="num text-[15px]">
            {scoreText(inn)} <span className="text-xs font-normal text-mu">({inn.overs} ov)</span>
          </span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[300px] border-collapse">
            <caption className="sr-only">Batting</caption>
            <thead>
              <tr className="border-b border-ln">
                <th scope="col" className={`${th} pl-4 text-left`}>
                  Batter
                </th>
                <th scope="col" className={th}>
                  R
                </th>
                <th scope="col" className={th}>
                  B
                </th>
                <th scope="col" className={th}>
                  4s
                </th>
                <th scope="col" className={th}>
                  6s
                </th>
                <th scope="col" className={`${th} pr-4`}>
                  SR
                </th>
              </tr>
            </thead>
            <tbody>
              {inn.batting.map((b) => (
                <tr key={b.name} className="border-b border-ln">
                  <th scope="row" className="w-full py-2.5 pr-1 pl-3 text-left font-normal sm:pl-4">
                    <span className="block text-sm font-semibold">
                      {b.name}
                      {!b.dismissal && <span className="text-aci"> *</span>}
                    </span>
                    <span className="block text-xs text-mu">{b.dismissal ?? 'not out'}</span>
                  </th>
                  <td className={`${td} font-bold`}>{b.runs}</td>
                  <td className={td}>{b.balls}</td>
                  <td className={`${td} hidden min-[360px]:table-cell`}>{b.fours}</td>
                  <td className={`${td} hidden min-[360px]:table-cell`}>{b.sixes}</td>
                  <td className={`${td} pr-3 text-mu sm:pr-4`}>{strikeRate(b.runs, b.balls)}</td>
                </tr>
              ))}
              <tr className="border-b border-ln">
                <th
                  scope="row"
                  className="py-2.5 pl-3 text-left text-sm font-normal text-mu sm:pl-4"
                >
                  Extras{' '}
                  {inn.extras.detail && <span className="text-xs">({inn.extras.detail})</span>}
                </th>
                <td className={`${td} font-bold`}>{inn.extras.total}</td>
                <td colSpan={4} />
              </tr>
              <tr>
                <th scope="row" className="py-3 pl-4 text-left text-sm font-bold">
                  Total
                </th>
                <td className={`${td} font-bold`} colSpan={5}>
                  <span className="pr-2 sm:pr-2">
                    {scoreText(inn)} <span className="font-normal text-mu">({inn.overs} ov)</span>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        {inn.yetToBat.length > 0 && (
          <p className="border-t border-ln px-4 py-3 text-sm">
            <span className="text-mu">
              {inn.wickets === 10 || inn.yetToBat.length === 0 ? 'Did not bat' : 'Yet to bat'}:{' '}
            </span>
            {inn.yetToBat.join(', ')}
          </p>
        )}
      </section>

      {inn.fow.length > 0 && (
        <section className="card p-4">
          <h2 className="sec-title mb-3">Fall of wickets</h2>
          <ol className="flex flex-wrap gap-2">
            {inn.fow.map((f) => (
              <li
                key={f.wicket}
                className="rounded-inner border border-ln bg-sf2 px-2.5 py-1.5 text-xs"
              >
                <span className="num font-bold">
                  {f.score}-{f.wicket}
                </span>{' '}
                {f.batter} <span className="num text-mu">{f.over}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[300px] border-collapse">
            <caption className="sr-only">Bowling</caption>
            <thead>
              <tr className="border-b border-ln">
                <th scope="col" className={`${th} pl-4 text-left`}>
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
                <th scope="col" className={`${th} pr-4`}>
                  Econ
                </th>
              </tr>
            </thead>
            <tbody>
              {inn.bowling.map((b) => (
                <tr key={b.name} className="border-b border-ln last:border-0">
                  <th
                    scope="row"
                    className="w-full py-2.5 pr-1 pl-3 text-left text-sm font-semibold sm:pl-4"
                  >
                    {b.name}
                  </th>
                  <td className={td}>{oversFromBalls(b.balls)}</td>
                  <td className={td}>{b.maidens}</td>
                  <td className={td}>{b.runs}</td>
                  <td className={`${td} font-bold`}>{b.wickets}</td>
                  <td className={`${td} pr-3 text-mu sm:pr-4`}>{economy(b)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
