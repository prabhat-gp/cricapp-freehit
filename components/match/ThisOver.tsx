'use client'

import { useState } from 'react'
import type { Ball } from '@/lib/model'
import { BallChip } from '@/components/ui/BallChip'

/** Six slots for the current over. Tap a ball to read its commentary. */
export function ThisOver({ balls }: { balls: Ball[] }) {
  const [sel, setSel] = useState<number | null>(balls.length ? balls.length - 1 : null)
  const picked = sel !== null ? balls[sel] : undefined
  const runs = balls.reduce((a, b) => a + b.runs, 0)
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="sec-title">This over</h2>
        <span className="num text-xs text-mu">{runs} runs</span>
      </div>
      <div className="grid max-w-[300px] grid-cols-6 gap-1 min-[360px]:gap-2">
        {Array.from({ length: 6 }, (_, i) =>
          balls[i] ? (
            <button
              key={i}
              type="button"
              onClick={() => setSel(i)}
              aria-pressed={sel === i}
              className="tap grid aspect-square w-full max-w-11 place-items-center rounded-full classic:rounded-inner aria-pressed:ring-2 aria-pressed:ring-aci"
            >
              <BallChip ball={balls[i]} className="size-9!" />
            </button>
          ) : (
            <span key={i} className="grid aspect-square w-full max-w-11 place-items-center">
              <BallChip className="size-9!" />
            </span>
          ),
        )}
      </div>
      {picked && (
        <p className="mt-3 text-sm leading-relaxed" aria-live="polite">
          <span className="num mr-1.5 font-bold">{picked.over}</span>
          <span className="font-semibold">
            {picked.bowler} to {picked.batter}:
          </span>{' '}
          <span className="text-mu">{picked.text}</span>
        </p>
      )}
    </div>
  )
}
