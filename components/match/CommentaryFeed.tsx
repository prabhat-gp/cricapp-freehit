'use client'

import { useState } from 'react'
import type { Ball } from '@/lib/model'
import { BallChip } from '@/components/ui/BallChip'

const FILTERS = [
  { k: 'all', label: 'All' },
  { k: 'boundaries', label: '4s & 6s' },
  { k: 'wickets', label: 'Wickets' },
] as const
type F = (typeof FILTERS)[number]['k']

export function CommentaryList({ balls }: { balls: Ball[] }) {
  if (!balls.length) return <p className="py-4 text-sm text-mu">Nothing here yet.</p>
  return (
    <ol className="divide-y divide-ln">
      {balls.map((b) => (
        <li key={b.over + b.batter + b.text} className="flex gap-3 py-3">
          <div className="flex w-11 flex-none flex-col items-center gap-1">
            <BallChip ball={b} />
            <span className="num text-[11px] text-mu">{b.over}</span>
          </div>
          <p className="min-w-0 text-sm leading-relaxed">
            <span className="font-semibold">
              {b.bowler} to {b.batter}
            </span>
            <span className="block text-mu">{b.text}</span>
          </p>
        </li>
      ))}
    </ol>
  )
}

export function CommentaryFeed({ balls }: { balls: Ball[] }) {
  const [f, setF] = useState<F>('all')
  const shown = balls.filter((b) =>
    f === 'all'
      ? true
      : f === 'wickets'
        ? b.kind === 'wicket'
        : b.kind === 'four' || b.kind === 'six',
  )
  return (
    <div>
      <div
        role="group"
        aria-label="Filter commentary"
        className="hide-scrollbar mb-2 flex gap-2 overflow-x-auto py-1"
      >
        {FILTERS.map((x) => (
          <button
            key={x.k}
            type="button"
            aria-pressed={f === x.k}
            onClick={() => setF(x.k)}
            className="chip tap"
          >
            {x.label}
          </button>
        ))}
      </div>
      <CommentaryList balls={shown} />
    </div>
  )
}
