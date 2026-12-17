'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { MatchSummary } from '@/lib/model'
import { usePrefs } from '@/hooks/usePrefs'
import { EyeIcon } from '@/components/ui/Icons'
import { ScoreLine } from './ScoreLine'

/** A finished match. With spoiler mode on, scores stay hidden until tapped. */
export function ResultRow({ m }: { m: MatchSummary }) {
  const { spoiler } = usePrefs()
  const [revealed, setRevealed] = useState(false)
  const hidden = spoiler && !revealed
  return (
    <div className="py-3">
      <p className="mb-2 truncate text-xs text-mu">
        {m.title} · {m.seriesName.split(',')[0]}
      </p>
      {hidden ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="flex min-h-11 w-full items-center gap-2 rounded-inner border border-dashed border-ln px-3 text-sm text-mu"
        >
          <EyeIcon />
          {m.teams[0]} v {m.teams[1]}: tap to reveal the result
        </button>
      ) : (
        <Link href={`/match/${m.id}`} className="block space-y-1.5">
          {m.teams.map((c) => (
            <ScoreLine key={c} m={m} code={c} />
          ))}
          <p className="pt-0.5 text-sm font-medium">{m.status}</p>
        </Link>
      )}
    </div>
  )
}
